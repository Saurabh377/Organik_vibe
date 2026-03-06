const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI || 'mongodb+srv://Yeshwanth:Yeshwanth%241430@cluster0.8tutem7.mongodb.net/organik_vibes?retryWrites=true&w=majority';

mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('MongoDB connected');
    process.exit(0);
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
