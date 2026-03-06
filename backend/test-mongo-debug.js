const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI || 'mongodb+srv://Yeshwanth:Yeshwanth%241430@cluster0.8tutem7.mongodb.net/organik_vibes?retryWrites=true&w=majority';

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 5000,
  tlsInsecure: true,
  tlsAllowInvalidCertificates: true
})
  .then(() => {
    console.log('connected (tlsInsecure true)');
    process.exit(0);
  })
  .catch(e => {
    console.error('error (tlsInsecure true):', e);
    process.exit(1);
  });
