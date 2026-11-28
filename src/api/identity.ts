const DEVICE_KEY = "autocaption.deviceId";
const PASSCODE_KEY = "autocaption.passcode";
export const PASSCODE_EVENT = "autocaption:passcode-required";

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode); value lives for this page only */
  }
}

let deviceId = readStorage(DEVICE_KEY);
let passcode = readStorage(PASSCODE_KEY) ?? "";

function getDeviceId(): string {
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    writeStorage(DEVICE_KEY, deviceId);
  }
  return deviceId;
}

export function setPasscode(value: string): void {
  passcode = value;
  writeStorage(PASSCODE_KEY, value);
}

export function authHeaders(): Record<string, string> {
  return { "x-device-id": getDeviceId(), "x-passcode": passcode };
}

export function notifyPasscodeRequired(): void {
  window.dispatchEvent(new Event(PASSCODE_EVENT));
}
