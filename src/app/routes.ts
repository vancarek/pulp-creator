// Where things live. "/" is the public archetypes-and-talents reference; the
// app proper (characters, editor, later views) starts at APP_ROOT.

export const APP_ROOT = "/app";

export const routes = {
  reference: "/",
  appHome: APP_ROOT,
  investigators: `${APP_ROOT}/badacze`,
  newCharacter: `${APP_ROOT}/nowa`,
  character: (slug: string) => `${APP_ROOT}/p/${slug}`,
};
