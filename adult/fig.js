// IO site drawings (adult distances).
const MARK='<marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--tg)"/></marker>';
const FIG={
 knee:(target)=>`<svg viewBox="0 0 240 290" role="img" aria-label="Right knee, front view"><defs>${MARK}</defs>
  <text x="120" y="14" text-anchor="middle" class="m">Right leg, front view</text>
  <path class="sk" d="M58,22 C60,70 64,104 68,128 C70,148 75,158 79,172 C83,212 87,252 89,290 L151,290 C153,252 157,212 161,172 C165,158 170,148 172,128 C176,104 180,70 182,22 Z"/>
  <path class="bn" d="M107,22 L107,86 C99,96 88,101 88,116 C88,129 100,133 121,133 C142,133 154,129 154,116 C154,101 143,96 135,86 L135,22 Z"/>
  <path class="bn" d="M90,144 C90,137 152,137 152,144 C152,162 141,177 137,197 L135,290 L107,290 L105,197 C101,177 90,162 90,144 Z"/>
  <ellipse class="lm" cx="121" cy="112" rx="16" ry="20"/>
  <ellipse class="lm" cx="121" cy="162" rx="8" ry="6"/>
  <text x="6" y="108" class="m">Patella</text>
  <path class="ms" d="M26,112 L103,112"/>
  ${target==='pt'?`<path class="ms" d="M26,163 L111,163"/><text x="6" y="158" class="m">Tibial</text><text x="6" y="174" class="m">tuberosity</text>
   <circle class="ring" cx="141" cy="163" r="12"/><circle class="tg" cx="141" cy="163" r="6"/>
   <path class="ms" d="M129,178 L153,178 M129,174 L129,182 M153,174 L153,182"/><text x="141" y="196" text-anchor="middle" class="m">2 cm</text>
   <text x="186" y="160" class="t">Insert</text><text x="186" y="174" class="t">here</text>`:''}
  ${target==='df'?`<circle class="ring" cx="137" cy="80" r="12"/><circle class="tg" cx="137" cy="80" r="6"/>
   <path class="ms" d="M162,80 L162,92 M158,92 L166,92 M158,80 L166,80"/><text x="170" y="91" class="m">≤1 cm</text>
   <text x="186" y="62" class="t">Insert</text><text x="186" y="76" class="t">here</text>
   <path class="ms" d="M121,58 L121,66 M121,62 L137,62 M137,58 L137,66"/><text x="129" y="52" text-anchor="middle" class="m">1–2 cm</text>`:''}
  <text x="70" y="282" text-anchor="middle" class="m">Lateral</text><text x="172" y="282" text-anchor="middle" class="m">Medial</text>
 </svg>`,
 ankle:()=>`<svg viewBox="0 0 240 290" role="img" aria-label="Right ankle, inner side view"><defs>${MARK}</defs>
  <text x="120" y="14" text-anchor="middle" class="m">Right ankle, inner side</text>
  <path class="sk" d="M84,22 L150,22 C150,96 152,160 156,198 C172,212 204,218 224,228 C233,232 233,252 222,256 L96,258 C80,258 72,246 74,230 C76,206 80,160 84,22 Z"/>
  <path class="bn" d="M108,22 L144,22 L146,184 C146,202 134,214 118,214 C104,214 98,202 104,190 L108,172 Z"/>
  <ellipse class="lm" cx="118" cy="204" rx="15" ry="12"/>
  <path class="ms" d="M72,222 L104,210"/><text x="8" y="224" class="m">Medial</text><text x="8" y="238" class="m">malleolus</text>
  <circle class="ring" cx="126" cy="172" r="12"/><circle class="tg" cx="126" cy="172" r="6"/>
  <path class="ms" d="M160,172 L160,204 M156,172 L164,172 M156,204 L164,204"/><text x="168" y="184" class="m">3 cm</text><text x="168" y="198" class="m">(2 fingers)</text>
  <text x="168" y="150" class="t">Insert here,</text><text x="168" y="164" class="t">flat of tibia</text>
  <path class="ms" d="M196,272 L228,272" marker-end="url(#ah)" style="stroke:var(--mute)"/><text x="150" y="276" class="m">toes</text>
 </svg>`,
 shoulder:()=>`<svg viewBox="0 0 240 290" role="img" aria-label="Right shoulder, front view"><defs>${MARK}</defs>
  <text x="120" y="14" text-anchor="middle" class="m">Right shoulder, front view</text>
  <path class="sk" d="M240,34 C190,32 142,32 112,42 C74,54 52,84 50,126 L52,290 L240,290 Z"/>
  <path class="ms" d="M124,156 L122,290" style="stroke:var(--skinline)"/>
  <path class="bn" d="M232,78 C200,68 162,64 132,68" style="stroke-dasharray:none;fill:none;stroke-width:7;stroke:var(--lmk)"/>
  <text x="196" y="94" class="m">Clavicle</text>
  <circle class="bn" cx="100" cy="96" r="30"/>
  <path class="bn" d="M80,116 L86,290 L114,290 L120,118 Z"/>
  <ellipse class="lm" cx="79" cy="104" rx="12" ry="15"/>
  <path class="ms" d="M66,104 L30,128"/><text x="4" y="142" class="m">Greater</text><text x="4" y="156" class="m">tubercle</text>
  <path class="ar" d="M34,52 L70,92" marker-end="url(#ah)"/>
  <circle class="ring" cx="79" cy="102" r="12"/><circle class="tg" cx="79" cy="102" r="6"/>
  <text x="4" y="30" class="t">45°, aim toward</text><text x="4" y="44" class="t">the opposite hip</text>
  <text x="138" y="200" class="m">Hand on belly,</text><text x="138" y="214" class="m">elbow at side</text>
 </svg>`,
 needle:(hub)=>`<svg viewBox="0 0 240 150" role="img" aria-label="Needle depth check">
  <rect x="0" y="62" width="240" height="40" class="sk"/>
  <rect x="0" y="102" width="240" height="48" class="bn" style="stroke-dasharray:none"/>
  <text x="8" y="86" class="m">Skin and tissue</text><text x="8" y="132" class="m">Bone</text>
  <rect x="104" y="8" width="32" height="22" rx="4" fill="${hub}" stroke="rgba(0,0,0,.35)"/>
  <rect x="117" y="30" width="6" height="84" fill="#8f99a3"/>
  <rect x="116" y="42" width="8" height="4" fill="#111"/>
  <path class="ms" d="M128,44 L144,36"/><text x="146" y="26" class="m">5 mm black</text><text x="146" y="40" class="m">line visible</text>
 </svg>`
};


