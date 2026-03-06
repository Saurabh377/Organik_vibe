const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'images', 'vegetables');
fs.mkdirSync(outDir, { recursive: true });

const images = [
  { file: 'tomato-vine.jpg', url: 'https://images.pexels.com/photos/5561355/pexels-photo-5561355.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop' },
  { file: 'radish-fresh.jpg', url: 'https://images.pexels.com/photos/9301/healthy-vegetables-restaurant-nature.jpg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop' },
  { file: 'lettuce-field.jpg', url: 'https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop' },
  { file: 'spinach-green.jpg', url: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'carrot-fresh.jpg', url: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'broccoli-green.jpg', url: 'https://images.unsplash.com/photo-1584868600529-0a30c4c1af59?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'cucumber-fresh.jpg', url: 'https://images.pexels.com/photos/3407854/pexels-photo-3407854.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop' },
  { file: 'capsicum-colors.jpg', url: 'https://images.unsplash.com/photo-1599599810471-cc4e440f7d4f?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'onion-bunch.jpg', url: 'https://images.pexels.com/photos/2324045/pexels-photo-2324045.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop' },
  { file: 'potato-harvest.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'cauliflower-white.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'peas-green.jpg', url: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'beans-green.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'cabbage-purple.jpg', url: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'beetroot-red.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'pumpkin-orange.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'zucchini-green.jpg', url: 'https://images.unsplash.com/photo-1584868600529-0a30c4c1af59?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'eggplant-purple.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' },
  { file: 'mushroom-white.jpg', url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80' }
];

const download = (fileUrl, dest) => new Promise((resolve, reject) => {
  const proto = fileUrl.startsWith('https') ? https : http;
  const request = proto.get(fileUrl, (response) => {
    if (response.statusCode !== 200) {
      return reject(new Error(`Failed to get '${fileUrl}' (${response.statusCode})`));
    }
    const fileStream = fs.createWriteStream(dest);
    response.pipe(fileStream);
    fileStream.on('finish', () => fileStream.close(resolve));
    fileStream.on('error', (err) => reject(err));
  });
  request.on('error', (err) => reject(err));
});

(async () => {
  console.log('Downloading vegetable images to', outDir);
  for (const img of images) {
    const dest = path.join(outDir, img.file);
    try {
      if (fs.existsSync(dest)) {
        console.log('Already exists:', img.file);
        continue;
      }
      process.stdout.write(`Downloading ${img.file}... `);
      await download(img.url, dest);
      console.log('done');
    } catch (err) {
      console.error('\nError downloading', img.url, err.message);
    }
  }
  console.log('All downloads attempted.');
})();
