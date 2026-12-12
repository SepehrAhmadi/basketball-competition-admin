import { io } from "socket.io-client";

function resolveSocketOrigin(apiUrl?: string, baseUrl?: string): string {
  const raw = apiUrl || baseUrl || "";
  try {
    return new URL(raw).origin;
  } catch {
    return raw.replace(/\/api\/v\d+\/?$/, "");
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const socketUrl = resolveSocketOrigin(
    config.public.API_URL as string | undefined,
    config.public.BASE_URL as string | undefined,
  );

  const socket = io(socketUrl, {
    autoConnect: false,
    transports: ["websocket"],
    auth: (cb) => {
      const token = useCookie<string | null>("token").value;
      cb(token ? { token } : {});
    },
  });

  return {
    provide: {
      socket,
    },
  };
});
