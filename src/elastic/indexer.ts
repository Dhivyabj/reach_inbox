import { Client } from '@elastic/elasticsearch';

const client = new Client({ node: 'http://localhost:9200' });

export async function createEmailIndex() {
  const indexName = 'emails';

  const exists = await client.indices.exists({ index: indexName });
  if (!exists.body) {
    await client.indices.create({
      index: indexName,
      body: {
        mappings: {
          properties: {
            subject: { type: 'text' },
            body: { type: 'text' },
            accountId: { type: 'keyword' },
            folder: { type: 'keyword' },
            date: { type: 'date' },
            aiCategory: { type: 'keyword' },
            indexedAt: { type: 'date' }
          }
        }
      }
    });
    console.log(` Created index: ${indexName}`);
  } else {
    console.log(` Index already exists: ${indexName}`);
  }
}