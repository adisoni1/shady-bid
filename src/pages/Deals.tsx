import { Link } from "react-router-dom";
import DealOfTheDay from "../scratch/DealOfTheDay";
import { dealOfTheDay } from "../data/dailyDeals";

export default function Deals() {
  const tomorrow = dealOfTheDay(new Date(Date.now() + 86_400_000));
  return (
    <section className="section deals-page">
      <div className="deals-copy">
        <p className="eyebrow">Beta preview · Deals</p>
        <h1>Scratch. <span className="grad">Steal.</span> Repeat.</h1>
        <p className="lede left">
          Every day our partners drop one absurd deal. Our AI picks it, you scratch for it, and you get
          15 minutes to claim it before it goes to the next most compatible human.
        </p>
        <ul className="checks">
          <li>✦ One free scratch-off per day</li>
          <li>✦ Claims are matched to your VibeGraph™</li>
          <li>✦ Full deal feed + live auctions unlock at launch</li>
        </ul>
        <div className="locked-card">
          <span>🔒</span>
          <div>
            <b>Tomorrow's card</b>
            <p>Rumored to be a {tomorrow.partner} drop. Beta testers get it first.</p>
          </div>
        </div>
        <p className="fineprint">
          Not on the beta list yet? <Link to="/#apply" className="inline-link">Request access</Link>.
        </p>
      </div>
      <DealOfTheDay />
    </section>
  );
}
