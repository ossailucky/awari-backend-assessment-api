import { ObjectType, Field, ID, Int } from '@nestjs/graphql';

@ObjectType()
export class PostType {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field()
  content: string;

  @Field(() => ID)
  authorId: string;

  @Field(() => Int)
  likeCount: number;

  @Field(() => Int)
  dislikeCount: number;

  @Field()
  hasLiked: boolean;

  @Field()
  hasDisliked: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

@ObjectType()
export class PostUpdatePayload {
  @Field(() => ID)
  postId: string;

  @Field(() => Int)
  likeCount: number;

  @Field(() => Int)
  dislikeCount: number;

  @Field(() => String)
  timestamp: string;
}

@ObjectType()
export class LikePostResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;

  @Field(() => PostType)
  post: PostType;
}

@ObjectType()
export class DislikePostResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;

  @Field(() => PostType)
  post: PostType;
}