import { Plugin } from '@nestjs/apollo';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { Injectable } from '@nestjs/common';
import {
  ApolloServerPlugin,
  GraphQLRequestContextDidResolveOperation,
  GraphQLRequestListener,
} from '@apollo/server';
import { GraphQLError } from 'graphql';
import {
  fieldExtensionsEstimator,
  getComplexity,
  simpleEstimator,
} from 'graphql-query-complexity';

const MAX_QUERY_COMPLEXITY = 200;

@Plugin()
@Injectable()
export class QueryComplexityPlugin implements ApolloServerPlugin {
  constructor(private readonly gqlSchemaHost: GraphQLSchemaHost) {}

  async requestDidStart(): Promise<GraphQLRequestListener<object>> {
    return {
      didResolveOperation: async (
        requestContext: GraphQLRequestContextDidResolveOperation<object>,
      ) => {
        const queryText = requestContext.request.query ?? '';
        if (
          requestContext.request.operationName === 'IntrospectionQuery' ||
          queryText.includes('__schema') ||
          queryText.includes('__type')
        ) {
          return;
        }

        const complexity = getComplexity({
          schema: this.gqlSchemaHost.schema,
          operationName: requestContext.request.operationName,
          query: requestContext.document,
          variables: requestContext.request.variables,
          estimators: [
            fieldExtensionsEstimator(),
            simpleEstimator({ defaultComplexity: 1 }),
          ],
        });

        console.log(`GraphQL query complexity: ${complexity}`);

        if (complexity > MAX_QUERY_COMPLEXITY) {
          throw new GraphQLError(
            `Query is too complex: ${complexity}. Maximum allowed complexity: ${MAX_QUERY_COMPLEXITY}`,
          );
        }
      },
    };
  }
}
