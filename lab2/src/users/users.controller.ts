import {
  Body,
  Controller,
  Delete,
  Get,
  ParseIntPipe,
  Param,
  Patch,
  Post,
  Redirect,
  Render,
} from '@nestjs/common';
import { ensureFound } from '../common/ensure-found';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
  @Render('users/add')
  addForm() {
    return {
      title: 'Add User',
      year: new Date().getFullYear(),
    };
  }

  @Get(':id')
  @Render('users/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = ensureFound(await this.usersService.findOne(id), 'User');
    return {
      title: `User #${user.id}`,
      user,
      year: new Date().getFullYear(),
    };
  }

  @Get(':id/edit')
  @Render('users/edit')
  async editForm(@Param('id', ParseIntPipe) id: number) {
    const user = ensureFound(await this.usersService.findOne(id), 'User');
    return {
      title: `Edit User #${user.id}`,
      user,
      year: new Date().getFullYear(),
    };
  }

  @Post()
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
  ) {
    await this.usersService.update(id, updateUserDto);
    return { url: `/users/${id}` };
  }

  @Post(':id/delete')
  @Redirect('/users')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  @Patch(':id')
  updateApi(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  removeApi(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
