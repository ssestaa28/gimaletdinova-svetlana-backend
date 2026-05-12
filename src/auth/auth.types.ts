export type AuthModuleOptions = {
  connectionURI: string;
  apiKey: string;
  appInfo: {
    appName: string;
    apiDomain: string;
    websiteDomain: string;
    apiBasePath: string;
    websiteBasePath: string;
  };
};

