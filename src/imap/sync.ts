import Imap from 'node-imap';
import { simpleParser } from 'mailparser';
import dotenv from 'dotenv';
dotenv.config();

const imap = new Imap({
  user: process.env.IMAP_USER_1,
  password: process.env.IMAP_PASS_1,
  host: 'imap.gmail.com', // or your IMAP server
  port: 993,
  tls: true
});

function openInbox(cb: (err: Error | null, box?: Imap.Box) => void) {
  imap.openBox('INBOX', false, cb);
}

imap.once('ready', () => {
  console.log(' IMAP connected. Opening INBOX...');
  openInbox((err, box) => {
    if (err) throw err;

    // Initial sync: fetch last 30 days
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - 30);

    imap.search([['SINCE', sinceDate.toDateString()]], (err, results) => {
      if (err) throw err;
      if (!results || results.length === 0) {
        console.log('No recent emails found.');
        return enterIdle();
      }

      const fetcher = imap.fetch(results, { bodies: '', struct: true });

      fetcher.on('message', (msg, seqno) => {
        msg.on('body', async (stream) => {
          const parsed = await simpleParser(stream);
          console.log(`📨 [${parsed.date}] ${parsed.subject}`);
          // TODO: Send to Elasticsearch indexer
        });
      });

      fetcher.once('end', () => {
        console.log(' Initial sync complete.');
        enterIdle();
      });
    });
  });
});

function enterIdle() {
  console.log(' Entering IDLE mode...');
  imap.on('mail', (numNewMsgs) => {
    console.log(`📥 New mail arrived (${numNewMsgs})`);
    // TODO: Fetch and index the new email
  });

  imap.idle();
}

imap.once('error', (err) => {
  console.error(' IMAP error:', err);
});

imap.once('end', () => {
  console.log(' IMAP connection ended. Reconnecting...');
  setTimeout(() => imap.connect(), 5000);
});

imap.connect();