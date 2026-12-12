export const MOBILE_REDIRECT_SCHEME = "literaturestoryteller://";

export function isAllowedMobileRedirectUri(value: string) {
  return value.startsWith(MOBILE_REDIRECT_SCHEME) && !/[\r\n]/.test(value);
}
