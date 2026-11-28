import { useState, type FormEvent } from "react";
import { setPasscode } from "../api/identity";

export function PasscodeGate() {
  const [value, setValue] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setPasscode(value);
    window.location.reload();
  };

  return (
    <form className="card gate" onSubmit={submit}>
      <h2>Enter passcode</h2>
      <p className="muted">This AutoCaption instance is private.</p>
      <input
        type="password"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Passcode"
        autoFocus
      />
      <button className="btn primary" type="submit">
        Continue
      </button>
    </form>
  );
}
