import { Badge, Roll, Stage, Window } from '../../kit';
import type { Act } from '../../kit';

import "./table.css";

// Editing a cell in place: an amount in an invoices table is corrected and
// the total follows. Beats: the pointer double-clicks one amount, the cell
// becomes a field with its value selected, the new amount is typed over it,
// Enter commits, the cell washes once and the total rolls to match. Plays
// once; Replay is the reset.
//
// What makes an in-place edit read as the same cell:
// - The value doesn't move when the cell becomes a field. The field's ring
//   is drawn inside the cell and the text keeps its exact position, right
//   aligned, so only the ring and the caret arrive.
// - Select-all is shown (the value highlighted) before the first character
//   replaces it, so the typing reads as an overwrite, not an append.
// - The total changes after the commit, a beat later, not with each key:
//   the cause lands, then its effect (Roll's delay).
// - One wash on the edited cell, then gone. No toast: the table is the
//   confirmation.
//
// Real strings: every row. A table is the one place dense real data reads
// right; it is short (five rows) so none of it is noise.

interface S {
  edit: boolean;
  sel: boolean;
  val: string;
  amount: number;
  wash: boolean;
}

const ROWS = [
  { amount: 2400, due: "Oct 2", status: "Paid", who: "Halvorsen & Co" },
  { amount: 1200, due: "Oct 30", status: "Open", who: "Lumen Studio" },
  { amount: 860, due: "Nov 4", status: "Open", who: "Tidepool" },
  { amount: 3150, due: "Oct 12", status: "Overdue", who: "Northwind Air" },
  { amount: 540, due: "Oct 9", status: "Paid", who: "Kite Labs" },
];
const EDIT = 1;
const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
const TONES = { Open: "neutral", Overdue: "danger", Paid: "success" } as const;

const initial: S = {
  amount: 1200,
  edit: false,
  sel: false,
  val: "",
  wash: false,
};

async function script(a: Act<S>) {
  await a.wait(900);
  a.mark("open");
  await a.move({ at: "cell", x: 0.7, y: 0.5 });
  await a.wait(200);
  await a.click({ at: "cell", x: 0.7, y: 0.5 }, { double: true });
  a.put({ edit: true, sel: true, val: "1,200.00" });
  // Off the digits while typing, as a hand does once it goes to the keys
  await a.move({ at: "cell", x: -0.5, y: 1.5 }, { duration: 450 });
  await a.wait(200);
  a.mark("type");
  a.put({ sel: false, val: "" });
  await a.type("val", "1,450.00", { interval: 70 });
  await a.wait(400);
  // Enter commits. No keycap: it would sit over the total, the payoff
  a.mark("commit");
  a.put({ amount: 1450, edit: false, wash: true });
  await a.wait(900);
  a.put({ wash: false });
  await a.wait(1800);
}

export default function TableEdit() {
  return (
    <Stage<S>
      width={660}
      height={400}
      compact={{ below: 660, height: 400, width: 358 }}
      initial={initial}
      poster={{ ...initial, amount: 1450 }}
      script={script}
      play="once"
      cursor={{ at: { x: 600, y: 350 } }}
      className="te"
    >
      {(s) => {
        const total = ROWS.reduce(
          (n, r, i) => n + (i === EDIT ? s.amount : r.amount),
          0
        );
        return (
          <Window url="app.ledger.io/invoices" className="te-win">
            <div className="te-body">
              <div className="te-row te-row--head">
                <span>Customer</span>
                <span className="te-num">Amount</span>
                <span>Status</span>
                <span className="te-due">Due</span>
              </div>
              {ROWS.map((r, i) => (
                <div key={r.who} className="te-row">
                  <span className="te-who">{r.who}</span>
                  {i === EDIT ? (
                    <span
                      className="te-num te-cell"
                      data-target="cell"
                      data-edit={s.edit || undefined}
                      data-wash={s.wash || undefined}
                    >
                      <span className="te-ring" />
                      <span className="te-text">
                        {s.edit ? (
                          <>
                            <span className="te-dollar">$</span>
                            <span
                              className="te-sel"
                              data-on={s.sel || undefined}
                            >
                              {s.val}
                            </span>
                            <span
                              className="te-caret"
                              data-hide={s.sel || undefined}
                              key={s.val}
                            />
                          </>
                        ) : (
                          money(s.amount)
                        )}
                      </span>
                    </span>
                  ) : (
                    <span className="te-num">{money(r.amount)}</span>
                  )}
                  <span>
                    <Badge tone={TONES[r.status as keyof typeof TONES]}>
                      {r.status}
                    </Badge>
                  </span>
                  <span className="te-due">{r.due}</span>
                </div>
              ))}
              <div className="te-row te-row--foot">
                <span>Total</span>
                <span className="te-num">
                  <Roll delay={250}>{money(total)}</Roll>
                </span>
              </div>
            </div>
          </Window>
        );
      }}
    </Stage>
  );
}
