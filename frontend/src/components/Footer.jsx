import { Link } from "react-router-dom";

const INFO = {
  name: "Gillani Royal Restaurant",
  address: "Kohinoor, Faisalabad",
  phone: "0345-6789001",
  email: "gillanirestaurant@gmail.com",
};

const hours = [
  ["Monday – Thursday", "12 PM – 11 PM"],
  ["Friday", "2 PM – 12 AM"],
  ["Saturday – Sunday", "12 PM – 2 AM"],
];

const icons = {
  pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z",
  mail: "M3 6h18v12H3V6Zm0 1 9 6 9-6",
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-accent" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

const heading = "mb-4 text-xs font-bold uppercase tracking-[0.2em] text-accent";

export default function Footer({ token, hasCart }) {
  return (
    <footer className={`mt-16 bg-[#1c120d] text-white ${hasCart ? "pb-24" : ""}`}>
      <div className="h-1 bg-gradient-to-r from-primary via-accent to-primary" />

      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-10 md:grid-cols-3">
        <div>
          <h2 className="font-serif text-3xl font-bold">{INFO.name}</h2>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/60">
            Fresh ingredients, great taste and quick service. Scan, order and enjoy right at your table.
          </p>
          <div className="mt-5 flex gap-3 text-sm font-semibold">
            <Link to={`/table/${token}/orders`}
              className="rounded-full bg-primary px-5 py-2 transition hover:bg-accent hover:text-brown">
              My Orders
            </Link>
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="cursor-pointer rounded-full border border-white/30 px-5 py-2 transition hover:border-accent hover:text-accent">
              Back to top
            </button>
          </div>
        </div>

        <div>
          <h3 className={heading}>Opening Hours</h3>
          <dl className="space-y-3 text-sm">
            {hours.map(([day, time]) => (
              <div key={day} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-white/60">{day}</dt>
                <dd className="font-semibold">{time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3 className={heading}>Contact Us</h3>
          <ul className="space-y-4 text-sm text-white/70">
            <li className="flex items-center gap-3"><Icon name="pin" />{INFO.address}</li>
            <li className="flex items-center gap-3">
              <Icon name="phone" />
              <a href={`tel:${INFO.phone}`} className="hover:text-accent">{INFO.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="mail" />
              <a href={`mailto:${INFO.email}`} className="break-all hover:text-accent">{INFO.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <p className="border-t border-white/10 px-6 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {INFO.name}. All rights reserved.
      </p>
    </footer>
  );
}