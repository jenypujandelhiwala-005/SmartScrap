const { MongoClient } = require('mongodb');

const connectDB = async () => {
const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);
    await client.connect(); 
  const db = client.db("SmartScrap");
  return db;

}

module.exports={
    connectDB
}