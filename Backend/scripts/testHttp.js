import { httpClient } from '../src/utils/httpClient.js';

const run = async () => {
  console.log('Success case:');
  console.log(await httpClient.get('https://api.github.com/zen'));

  console.log('\nError case (404, retry nahi hona chahiye):');
  try {
    await httpClient.get('https://api.github.com/this-does-not-exist');
  } catch (error) {
    console.log(`Caught: ${error.message} | status: ${error.statusCode}`);
  }

  console.log('\nTimeout case (retry hona chahiye):');
  try {
    await httpClient.get('https://10.255.255.1', { timeoutMs: 1000, retries: 2 });
  } catch (error) {
    console.log(`Caught after retries: ${error.name}`);
  }
};

run();