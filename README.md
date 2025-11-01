# Snappy Interaction API

A high-performance, real-time social media interaction API built with NestJS, GraphQL, MongoDB, and Redis. Features instant like/dislike updates via GraphQL subscriptions.

##  Features

- **Real-time Updates**: GraphQL subscriptions with Redis PubSub for instant updates
- **Atomic Operations**: MongoDB atomic updates ensure data consistency
- **Scalable Architecture**: Optimized schema design with denormalized counts
- **WebSocket Support**: Bi-directional communication for live interactions
- **Docker Ready**: Complete containerization with docker-compose
- **GCP Deployment**: Production-ready Cloud Run configuration

##  Prerequisites

- Node.js 18+
- Docker & Docker Compose
- MongoDB 8.0+
- Redis 7.2+

##  Technology Stack

- **Framework**: NestJS with TypeScript
- **GraphQL**: Apollo Server with Subscriptions
- **Database**: MongoDB with Mongoose
- **Cache/PubSub**: Redis with graphql-redis-subscriptions
- **Cloud**: Google Cloud Platform (Cloud Run)

## Installation

### Local Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd awari-backend-assessment-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start services with Docker Compose**
```bash
docker-compose up -d
```

5. **Run the application**
```bash
npm run start:dev
```

The API will be available at:
- GraphQL Playground: http://localhost:3000/graphql
- WebSocket: ws://localhost:3000/graphql

## Docker Deployment

### Using Docker Compose (Recommended for Development)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

The compose setup includes:
- NestJS API (port 3000)
- MongoDB (port 27017)
- Redis (port 6379)
- MongoDB Express UI (port 8081)
- Redis Commander UI (port 8082)

## ☁️ GCP Deployment

### Prerequisites
- GCP account with billing enabled
- gcloud CLI installed and authenticated
- MongoDB Atlas or GCP MongoDB instance
- GCP Memorystore for Redis

### Deployment Steps

1. **Update configuration**
```bash
# Edit deploy-gcp.sh
PROJECT_ID="your-gcp-project-id"
REGION="us-central1"
```

2. **Create secrets**
```bash
echo -n "mongodb://your-connection-string" | \
  gcloud secrets create mongodb-uri --data-file=-

echo -n "your-redis-host" | \
  gcloud secrets create redis-config --data-file=-
```

3. **Deploy**
```bash
chmod +x deploy-gcp.sh
./deploy-gcp.sh
```

## API Documentation

### Authentication

All requests require the `X-User-Id` header:
```
X-User-Id: 507f1f77bcf86cd799439011
```

### Sample User IDs (from mongo-init.js)
- User 1: `507f1f77bcf86cd799439011`
- User 2: `507f1f77bcf86cd799439012`
- User 3: `507f1f77bcf86cd799439013`

### Sample Post IDs
- Post 1: `507f1f77bcf86cd799439021`
- Post 2: `507f1f77bcf86cd799439022`
- Post 3: `507f1f77bcf86cd799439023`

### Queries

#### Get Post
```graphql
query GetPost {
  post(id: "507f1f77bcf86cd799439021") {
    id
    title
    content
    authorId
    likeCount
    dislikeCount
    hasLiked
    hasDisliked
    createdAt
    updatedAt
  }
}
```

### Mutations

#### Like Post
```graphql
mutation LikePost {
  likePost(postId: "507f1f77bcf86cd799439021") {
    success
    message
    post {
      id
      likeCount
      dislikeCount
      hasLiked
      hasDisliked
    }
  }
}
```

#### Dislike Post
```graphql
mutation DislikePost {
  dislikePost(postId: "507f1f77bcf86cd799439021") {
    success
    message
    post {
      id
      likeCount
      dislikeCount
      hasLiked
      hasDisliked
    }
  }
}
```

### Subscriptions

#### Subscribe to Post Updates
```graphql
subscription OnPostUpdate {
  onPostUpdate(postId: "507f1f77bcf86cd799439021") {
    postId
    likeCount
    dislikeCount
    timestamp
  }
}
```

## Testing the Real-time Feature

1. **Open two browser tabs** with GraphQL Playground

2. **Tab 1: Subscribe to updates**
```graphql
subscription {
  onPostUpdate(postId: "507f1f77bcf86cd799439021") {
    postId
    likeCount
    dislikeCount
    timestamp
  }
}
```

3. **Tab 2: Like the post**
```graphql
mutation {
  likePost(postId: "507f1f77bcf86cd799439021") {
    success
    message
    post {
      likeCount
    }
  }
}
```

4. **Tab 1 will instantly receive the update!**

## Architecture

### Schema Design

**Posts Collection**
- `likedBy`: Array of user IDs (indexed for O(1) lookup)
- `dislikedBy`: Array of user IDs (indexed for O(1) lookup)
- `likeCount`: Denormalized count for fast retrieval
- `dislikeCount`: Denormalized count for fast retrieval

**Key Design Decisions**:
- Denormalized counts prevent array length calculations
- Indexed arrays enable fast membership checks
- Atomic MongoDB operations ensure consistency
- Redis PubSub scales across multiple instances

### Real-time Flow

1. User likes/dislikes a post
2. MongoDB performs atomic update
3. Service publishes event to Redis
4. Redis broadcasts to all subscribed clients
5. Clients receive instant updates

## Security Considerations

- Mock authentication provided
- Input validation with NestJS ValidationPipe
- MongoDB injection prevention via Mongoose
- Rate limiting recommended for production
- CORS configured (adjust for production)

## Performance Optimizations

- **Denormalized Counts**: No array length calculations
- **Indexed Arrays**: Fast membership checks
- **Atomic Updates**: Single database operation
- **Redis PubSub**: Scales horizontally
- **Connection Pooling**: Efficient resource usage
- **Lean Queries**: Return plain objects

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
docker-compose ps mongo

# View MongoDB logs
docker-compose logs mongo
```

### Redis Connection Issues
```bash
# Check if Redis is running
docker-compose ps redis

# Test Redis connection
docker-compose exec redis redis-cli ping
```

### Subscription Not Working
- Ensure Redis is running
- Check WebSocket connection in browser DevTools
- Verify correct post ID in subscription

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [GraphQL Subscriptions](https://www.apollographql.com/docs/apollo-server/data/subscriptions/)
- [MongoDB Atomic Operations](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [Redis PubSub](https://redis.io/docs/manual/pubsub/)

## License

MIT

##  Author

Ossai Lucky

---

**Built with ❤️ using NestJS, GraphQL, MongoDB, and Redis**