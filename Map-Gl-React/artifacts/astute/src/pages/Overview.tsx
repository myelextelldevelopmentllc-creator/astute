import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Map as MapIcon } from "lucide-react";
import {
  PROPERTIES,
  fmtCurrency,
  totalUnits,
  portfolioValue,
} from "../lib/portfolioData";
import Massing from "../components/home/Massing";

export default function Overview() {
  return (
    <div className="overview">
      <section className="front">
        <div className="lead">
          <small>Independent research</small>
          <h1>
            Real estate
            <br />
            <em>in focus.</em>
          </h1>
          <p>
            Explore Northeast multifamily properties, compare markets and model
            cash flows.
          </p>
          <div className="actions">
            <Link to="/portfolio">
              View portfolio <ArrowUpRight size={18} />
            </Link>
            <Link to="/tour">
              <MapIcon size={17} /> Map tour
            </Link>
          </div>
        </div>
        <Massing />
      </section>
      <section className="book">
        <header>
          <h2>Property studies</h2>
          <Link to="/strategy">
            Open simulator <ArrowRight size={16} />
          </Link>
        </header>
        <p>
          {PROPERTIES.length} examples · {totalUnits} units ·{" "}
          {fmtCurrency(portfolioValue)} total asking price · Unverified data
        </p>
        {PROPERTIES.map((p) => (
          <Link key={p.id} to={"/portfolio/" + p.id}>
            <strong>{p.name}</strong>
            <span>{p.location}</span>
            <span>{p.units} units</span>
            <b>{fmtCurrency(p.askingPrice)}</b>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </section>
    </div>
  );
}
