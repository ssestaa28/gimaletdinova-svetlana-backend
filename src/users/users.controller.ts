import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Redirect,
  Render,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUserContext } from '../auth/auth-user.types';
import { PublicAccess } from '../auth/public-access.decorator';
import { Roles } from '../auth/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

type RequestWithAuthUser = Request & { authUser?: AuthUserContext };

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @PublicAccess()
  @Get()
  @Render('users/index')
  async findAll() {
    const users = await this.usersService.findAll();
    return {
      title: 'Users',
      users,
      year: new Date().getFullYear(),
    };
  }

  @Get('add')
  @Roles('admin')
  @Render('users/add')
  addForm() {
    return {
      title: 'Add User',
      year: new Date().getFullYear(),
    };
  }

  @PublicAccess()
  @Get(':id')
  @Render('users/show')
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() req: RequestWithAuthUser) {
    const user = await this.usersService.findOneOrThrow(id);
    const authUser = req.authUser;

    return {
      title: `User #${user.id}`,
      user,
      canEditUser: this.canManageUser(id, authUser),
      canDeleteUser: authUser?.role === 'admin',
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Render('users/edit')
  async editForm(@Param('id', ParseIntPipe) id: number, @Req() req: RequestWithAuthUser) {
    this.ensureCanManageUser(id, req.authUser);
    const user = await this.usersService.findOneOrThrow(id);
    return {
      title: `Edit User #${user.id}`,
      user,
      year: new Date().getFullYear(),
    };
  }

  @Post()
  @Roles('admin')
  @Redirect('/users')
  async create(@Body() createUserDto: CreateUserDto) {
    const created = await this.usersService.create(createUserDto);
    return { url: `/users/${created.id}` };
  }

  @Post(':id/edit')
  @Redirect('/users')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @Req() req: RequestWithAuthUser,
  ) {
    this.ensureCanManageUser(id, req.authUser);
    await this.usersService.update(id, updateUserDto);
    return { url: `/users/${id}` };
  }

  @Post(':id/delete')
  @Roles('admin')
  @Redirect('/users')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  @Patch(':id')
  @Roles('admin')
  updateApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles('admin')
  removeApi(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  private ensureCanManageUser(
    targetUserId: number,
    authUser: AuthUserContext | undefined,
  ): void {
    if (!this.canManageUser(targetUserId, authUser)) {
      throw new ForbiddenException('Insufficient role');
    }
  }

  private canManageUser(
    targetUserId: number,
    authUser: AuthUserContext | undefined,
  ): boolean {
    if (!authUser) {
      return false;
    }

    if (authUser.role === 'admin') {
      return true;
    }

    return authUser.localUserId === targetUserId;
  }
}
