import { Resolver, Query, Mutation, Args, ID, Subscription } from '@nestjs/graphql';
import { UseGuards, Inject } from '@nestjs/common';
import { PostService, POST_UPDATED } from './post.service';
import { AuthGuard, CurrentUser } from './guard/auth.guard';
import { PostType, PostUpdatePayload, LikePostResponse, DislikePostResponse } from './types/post.types';
import { RedisPubSub } from 'graphql-redis-subscriptions';

@Resolver(() => PostType)
export class PostResolver {
  constructor(
    private readonly postService: PostService,
    @Inject('PUB_SUB') private pubSub: RedisPubSub,
  ) {}

  @Query(() => PostType, { name: 'post' })
  @UseGuards(AuthGuard)
  async getPost(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: { id: string },
  ): Promise<PostType> {
    return this.postService.findById(id, user.id);
  }

  @Mutation(() => LikePostResponse, { name: 'likePost' })
  @UseGuards(AuthGuard)
  async likePost(
    @Args('postId', { type: () => ID }) postId: string,
    @CurrentUser() user: { id: string },
  ): Promise<LikePostResponse> {
    const post = await this.postService.likePost(postId, user.id);
    
    return {
      success: true,
      message: post.hasLiked ? 'Post liked successfully' : 'Post unliked successfully',
      post,
    };
  }

  @Mutation(() => DislikePostResponse, { name: 'dislikePost' })
  @UseGuards(AuthGuard)
  async dislikePost(
    @Args('postId', { type: () => ID }) postId: string,
    @CurrentUser() user: { id: string },
  ): Promise<DislikePostResponse> {
    const post = await this.postService.dislikePost(postId, user.id);
    
    return {
      success: true,
      message: post.hasDisliked ? 'Post disliked successfully' : 'Post undisliked successfully',
      post,
    };
  }

  @Subscription(() => PostUpdatePayload, {
    name: 'onPostUpdate',
    filter: (payload, variables) => {
      return payload.onPostUpdate.postId === variables.postId;
    },
  })
  onPostUpdate(@Args('postId', { type: () => ID }) postId: string) {
    return this.pubSub.asyncIterator(`${POST_UPDATED}.${postId}`);
  }
}