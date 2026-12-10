import { Link } from "react-router-dom";
import DealOfTheDay from "../scratch/DealOfTheDay";
import { dealOfTheDay, loadPersona } from "../data/dailyDeals";
import { GiftCardWatch, GrowingPartners, PersonalPerks } from "../components/Perks";

export default function Deals() {
  const tomorrow = dealOfTheDay(new Date(Date.now() + 86_400_000));
  const persona = loadPersona();
  return (
    <>
      <section className="section deals-page">
        <div className="deals-copy">
          <p className="eyebrow">Beta preview · Deals</p>
          <h1>Scratch. <span className="grad">Steal.</span> Repeat.</h1>
          <p className="lede left">
            Every day a partner drops one unpublished rate. Then we stack your personal discounts on top: your
            card, your habits, your founding-tester credit. You get 15 minutes to claim it before it goes to the
            next most compatible human.
          </p>
          <ul className="checks">
            <li>One free scratch-off per day</li>
            <li>Personal stacks other members don't get</li>
            <li>Full deal feed + live auctions unlock at launch</li>
          </ul>
          <div className="card"><PersonalPerks profile={persona} /></div>
          <div className="locked-card">
            <span>🔒</span>
            <div>
              <b>Tomorrow's card</b>
              <p>Rumored to be a {tomorrow.partner} drop. Beta testers get it first.</p>
            </div>
          </div>
          {!persona && (
            <p className="fineprint">
              Your stacks unlock once Shady knows you. <Link to="/onboarding" className="inline-link">Meet your agent</Link>.
            </p>
          )}
        </div>
        <DealOfTheDay />
      </section>
      <section className="section deals-extras">
        <GiftCardWatch profile={persona} />
        <GrowingPartners profile={persona} />
      </section>
    </>
  );
}
