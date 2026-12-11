import { COMPANY, COMPANY_ADDRESS, SUPPORT_EMAIL, SUPPORT_PHONE } from "@/lib/constants";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="fgrid">
          <div>
            <h3>🍛 ChopTask</h3>
            <p>Do a task. Eat for free.</p>
            <p>A product of {COMPANY}.</p>
          </div>
          <div>
            <h3>Contact</h3>
            <p>{COMPANY_ADDRESS}</p>
            <p><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
            <p><a href={`tel:+234${SUPPORT_PHONE.slice(1)}`}>{SUPPORT_PHONE}</a></p>
          </div>
          <div>
            <h3>Explore</h3>
            <div className="fl">
              <a href="/#about">About us</a>
              <a href="/#tasks">Do a task</a>
              <a href="/post">Post a task</a>
              <a href="/eat">Where to eat</a>
              <a href="/free-meals">Free Meals</a>
              <a href="/verify">Verify a meal code</a>
            </div>
          </div>
        </div>
        <p className="copy">© 2026 {COMPANY}. All rights reserved.</p>
      </div>
    </footer>
  );
}
