export default async function (_input, ctx) {
  return {
    ok: true,
    service: 'TRTT Voyage PRAN Edition',
    authenticated: true,
    telegramUserId: ctx.initData.user.id
  };
}
