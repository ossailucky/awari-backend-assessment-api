// MongoDB initialization script
// This script runs when the container is first created

db = db.getSiblingDB('awariDB');

// Create sample users
db.users.insertMany([
  {
    _id: ObjectId('507f1f77bcf86cd799439011'),
    email: 'user1@example.com',
    username: 'user1',
    password: 'hashedpassword1',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId('507f1f77bcf86cd799439012'),
    email: 'user2@example.com',
    username: 'user2',
    password: 'hashedpassword2',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId('507f1f77bcf86cd799439013'),
    email: 'user3@example.com',
    username: 'user3',
    password: 'hashedpassword3',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Create sample posts
db.posts.insertMany([
  {
    _id: ObjectId('507f1f77bcf86cd799439021'),
    title: 'First Post',
    content: 'This is the content of the first post. Welcome to Snappy Interaction API!',
    authorId: ObjectId('507f1f77bcf86cd799439011'),
    likedBy: [],
    dislikedBy: [],
    likeCount: 0,
    dislikeCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId('507f1f77bcf86cd799439022'),
    title: 'Second Post',
    content: 'Another interesting post with some initial engagement.',
    authorId: ObjectId('507f1f77bcf86cd799439012'),
    likedBy: [ObjectId('507f1f77bcf86cd799439011')],
    dislikedBy: [],
    likeCount: 1,
    dislikeCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId('507f1f77bcf86cd799439023'),
    title: 'Third Post',
    content: 'This post has mixed reactions from the community.',
    authorId: ObjectId('507f1f77bcf86cd799439013'),
    likedBy: [ObjectId('507f1f77bcf86cd799439011')],
    dislikedBy: [ObjectId('507f1f77bcf86cd799439012')],
    likeCount: 1,
    dislikeCount: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Create indexes
db.posts.createIndex({ authorId: 1 });
db.posts.createIndex({ createdAt: -1 });
db.posts.createIndex({ likedBy: 1 });
db.posts.createIndex({ dislikedBy: 1 });

db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 });

print('Database initialized with sample data!');