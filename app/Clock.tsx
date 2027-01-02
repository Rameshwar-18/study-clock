import { pad } from "./timing";

export function Readout({ value, fraction }: { value: string; fraction?: string }) {
  return (
    <div role="timer" className={"readout" + (value.length > 5 ? " with-hours" : "")}
      aria-label={value + (fraction ? "." + fraction : "")}>
      {value.split("").map((digit, index) => (
        <span key={index} aria-hidden className={digit === ":" ? "colon" : ""}>{digit}</span>
      ))}
      {fraction && <small aria-hidden>.{fraction}</small>}
    </div>
  );
}

function FlipUnit({ value, previous }: { value: string; previous: string }) {
  return (
    <div className="flip-unit" aria-hidden>
      <span className="upper">{value}</span>
      <span className="lower">{value}</span>
      {value !== previous && (
        <div key={value} className="flaps">
          <span className="lower old">{previous}</span>
          <span className="upper front">{previous}</span>
          <span className="lower back">{value}</span>
        </div>
      )}
    </div>
  );
}

function parts(time: number) {
  const date = new Date(time);
  return [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad);
}

export function Clock({ now, flip }: { now: number; flip: boolean }) {
  const time = parts(now);
  const previous = parts(now - 1000);
  return (
    <>
      {flip ? (
        <div className="flip-clock" role="timer" aria-label={time.join(":")}>
          {time.map((value, index) => <FlipUnit key={index} value={value} previous={previous[index]} />)}
        </div>
      ) : (
        <Readout value={time.slice(0, 2).join(":")} />
      )}
      <p className="clock-date">{new Date(now).toLocaleDateString(undefined, { dateStyle: "full" })}</p>
    </>
  );
}
