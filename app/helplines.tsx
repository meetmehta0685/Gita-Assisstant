type Line = { name: string; number: string; about: string };

const EMERGENCY: Line = { name: "Emergency", number: "112", about: "Police, ambulance, immediate danger" };
const TELE_MANAS: Line = { name: "Tele-MANAS", number: "14416", about: "Mental health support, Government of India" };
const LINES: Record<"self_harm" | "abuse", Line[]> = {
  self_harm: [TELE_MANAS, EMERGENCY],
  abuse: [
    EMERGENCY,
    { name: "Women Helpline", number: "181", about: "Violence or abuse against women" },
    { name: "Childline", number: "1098", about: "If you are under 18" },
    TELE_MANAS,
  ],
};

export function Helplines({ kind }: { kind: "self_harm" | "abuse" }) {
  return (
    <>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {LINES[kind].map((line) => (
          <li key={line.number}>
            <a href={`tel:${line.number}`} className="flex items-center justify-between gap-4 py-3 hover:text-peacock">
              <span>
                <span className="block font-semibold">{line.name}</span>
                <span className="block text-sm text-soft">{line.about}</span>
              </span>
              <span className="text-2xl font-semibold tabular-nums text-peacock">{line.number}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-soft">
        Outside India:{" "}
        <a className="text-peacock underline" href="https://findahelpline.com" target="_blank" rel="noreferrer">
          findahelpline.com
        </a>
      </p>
    </>
  );
}
