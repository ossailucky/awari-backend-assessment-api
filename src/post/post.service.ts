import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { RedisPubSub } from 'graphql-redis-subscriptions';

export const POST_UPDATED = 'postUpdated';

@Injectable()
export class PostService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @Inject('PUB_SUB') private pubSub: RedisPubSub,
  ) {}

  async findById(postId: string, userId?: string): Promise<any> {
    if (!Types.ObjectId.isValid(postId)) {
      throw new NotFoundException('Invalid post ID format');
    }

    const post = await this.postModel.findById(postId).lean();
    
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Check if current user has liked/disliked
    const hasLiked = userId ? post.likedBy.some(id => id.toString() === userId) : false;
    const hasDisliked = userId ? post.dislikedBy.some(id => id.toString() === userId) : false;

    return {
      id: post._id.toString(),
      title: post.title,
      content: post.content,
      authorId: post.authorId.toString(),
      likeCount: post.likeCount,
      dislikeCount: post.dislikeCount,
      hasLiked,
      hasDisliked,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  async likePost(postId: string, userId: string): Promise<any> {
    if (!Types.ObjectId.isValid(postId) || !Types.ObjectId.isValid(userId)) {
      throw new NotFoundException('Invalid ID format');
    }

    const userObjectId = new Types.ObjectId(userId);

    // Use findOneAndUpdate with atomic operations
    const post = await this.postModel.findById(postId);
    
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const hasLiked = post.likedBy.some(id => id.equals(userObjectId));
    const hasDisliked = post.dislikedBy.some(id => id.equals(userObjectId));

    let update: any = {};

    if (hasLiked) {
      // Unlike: Remove from likedBy array and decrement count
      update = {
        $pull: { likedBy: userObjectId },
        $inc: { likeCount: -1 },
      };
    } else {
      // Like: Add to likedBy array and increment count
      update = {
        $addToSet: { likedBy: userObjectId },
        $inc: { likeCount: 1 },
      };

      // If user has disliked, remove dislike
      if (hasDisliked) {
        update.$pull = { dislikedBy: userObjectId };
        update.$inc.dislikeCount = -1;
      }
    }

    const updatedPost = await this.postModel.findByIdAndUpdate(
      postId,
      update,
      { new: true },
    ).lean();

    // Publish update to subscribers
    if (!updatedPost) {
      throw new NotFoundException('Failed to update post');
    }
    
    await this.publishPostUpdate(postId, updatedPost.likeCount, updatedPost.dislikeCount);

    return this.findById(postId, userId);
  }

  async dislikePost(postId: string, userId: string): Promise<any> {
    if (!Types.ObjectId.isValid(postId) || !Types.ObjectId.isValid(userId)) {
      throw new NotFoundException('Invalid ID format');
    }

    const userObjectId = new Types.ObjectId(userId);

    const post = await this.postModel.findById(postId);
    
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const hasLiked = post.likedBy.some(id => id.equals(userObjectId));
    const hasDisliked = post.dislikedBy.some(id => id.equals(userObjectId));

    let update: any = {};

    if (hasDisliked) {
      // Undislike: Remove from dislikedBy array and decrement count
      update = {
        $pull: { dislikedBy: userObjectId },
        $inc: { dislikeCount: -1 },
      };
    } else {
      // Dislike: Add to dislikedBy array and increment count
      update = {
        $addToSet: { dislikedBy: userObjectId },
        $inc: { dislikeCount: 1 },
      };

      // If user has liked, remove like
      if (hasLiked) {
        update.$pull = { likedBy: userObjectId };
        update.$inc.likeCount = -1;
      }
    }

    const updatedPost = await this.postModel.findByIdAndUpdate(
      postId,
      update,
      { new: true },
    ).lean();


    if (!updatedPost) {
      throw new NotFoundException('Failed to update post');
    }
    // Publish update to subscribers
    await this.publishPostUpdate(postId, updatedPost.likeCount, updatedPost.dislikeCount);

    return this.findById(postId, userId);
  }

  private async publishPostUpdate(postId: string, likeCount: number, dislikeCount: number) {
    const payload = {
      postId,
      likeCount,
      dislikeCount,
      timestamp: new Date().toISOString(),
    };

    await this.pubSub.publish(`${POST_UPDATED}.${postId}`, {
      onPostUpdate: payload,
    });
  }

  async createPost(title: string, content: string, authorId: string): Promise<any> {
    const post = new this.postModel({
      title,
      content,
      authorId: new Types.ObjectId(authorId),
      likedBy: [],
      dislikedBy: [],
      likeCount: 0,
      dislikeCount: 0,
    });

    const savedPost = await post.save() as PostDocument;
    return this.findById((savedPost._id as Types.ObjectId).toString(), authorId);
  }
}