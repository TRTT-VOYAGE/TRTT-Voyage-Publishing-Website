import { api } from 'sdk';

export default async function (message) {
  const text = typeof message.text === 'string' ? message.text.trim() : '';
  const command = text.split(/\s+/, 1)[0].split('@', 1)[0].toLowerCase();

  if (command === '/start' || command === '/help') {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: [
        '💎 TRTT Voyage · PRAN Edition',
        '',
        'Use the bot menu button “PRAN Invoice” to open the invoice Mini App.',
        'Create line items, calculate VAT, and print or save your invoice as PDF.',
        '',
        'Commands:',
        '/start — welcome',
        '/invoice — open the invoice menu',
        '/help — help',
        '',
        'Drafts are currently created locally in the Mini App. Do not send payment-card or bank credentials to this bot.'
      ].join('\n')
    });
    return;
  }

  if (command === '/invoice') {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'Open the PRAN Invoice Mini App using the menu button beside the message box. If it is not visible yet, the Owner must finish the BotFather Mini App setup.'
    });
  }
}
