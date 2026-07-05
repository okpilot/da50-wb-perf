import { useEffect } from 'react';

interface AfmModalProps {
  open: boolean;
  onClose: () => void;
}

export function AfmModal({ open, onClose }: AfmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      className={`modal${open ? ' on' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="m-card" role="dialog" aria-modal="true" aria-label="AFM Mass and Balance extract">
        <div className="m-hd">
          <div>
            <div className="m-t">DA 50 RG — Mass &amp; Balance</div>
            <div className="m-s">
              Reference data used by this calculator — always verify against your aircraft's own manual.
            </div>
          </div>
          <button className="iconbtn" type="button" onClick={onClose} title="Close" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="m-src">
          Source: Diamond DA 50 RG AFM, Doc. No. 9.01.01-E, Rev. 20 (07-Aug-2025) — §2.6/2.7 Operating
          Limitations, §6 Mass &amp; Balance.
        </div>
        <div className="m-grid">
          <section>
            <h4>Mass limits</h4>
            <dl>
              <div>
                <dt>MTOM — max take-off mass</dt>
                <dd>1999 kg</dd>
              </div>
              <div>
                <dt>MLM — max landing mass</dt>
                <dd>1999 kg</dd>
              </div>
              <div>
                <dt>MZFM — max zero-fuel mass</dt>
                <dd>1900 kg</dd>
              </div>
              <div>
                <dt>Min flight mass</dt>
                <dd>1480 kg</dd>
              </div>
              <div>
                <dt>Max occupants (§2.11)</dt>
                <dd>5</dd>
              </div>
            </dl>
          </section>
          <section>
            <h4>Longitudinal arms — m aft of datum</h4>
            <dl>
              <div>
                <dt>Front seats — pilot &amp; pax</dt>
                <dd>2.24</dd>
              </div>
              <div>
                <dt>Rear seats — L / C / R</dt>
                <dd>3.13</dd>
              </div>
              <div>
                <dt>Fuel — main + aux</dt>
                <dd>2.63</dd>
              </div>
              <div>
                <dt>Baggage fwd — Area A / Comp. C</dt>
                <dd>3.98</dd>
              </div>
              <div>
                <dt>Baggage aft — Area B / Comp. D</dt>
                <dd>4.35</dd>
              </div>
            </dl>
          </section>
          <section>
            <h4>Fuel</h4>
            <dl>
              <div>
                <dt>Usable (main 25.0 + aux 24.0 USG)</dt>
                <dd>49.0 USG</dd>
              </div>
              <div>
                <dt>Usable — litres</dt>
                <dd>185.5 L</dd>
              </div>
              <div>
                <dt>Density</dt>
                <dd>0.84 kg/L</dd>
              </div>
            </dl>
          </section>
          <section>
            <h4>Baggage limits</h4>
            <dl>
              <div>
                <dt>Fwd (Area A + Comp. C)</dt>
                <dd>≤ 50 kg</dd>
              </div>
              <div>
                <dt>Aft (Area B + Comp. D)</dt>
                <dd>≤ 40 kg</dd>
              </div>
            </dl>
            <p className="m-note">
              The four AFM bins (floor Areas A/B + below-floor Comp. C/D, §7.14) are grouped into Fwd and
              Aft here; per-compartment sub-limits still apply.
            </p>
          </section>
        </div>
        <div className="m-foot">
          <p className="m-note">
            Basic empty mass and its CG arm are specific to each airframe — taken from that aircraft's
            weighing report, not this table. The sheet's BEM is an editable example.
          </p>
        </div>
      </div>
    </div>
  );
}
