import { createEmailIndex } from './elastic/indexer';

createEmailIndex().catch(console.error);