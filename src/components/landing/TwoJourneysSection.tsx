import React from 'react'
import Link from 'next/link'
import { MapPin, Stamp, Users, Sparkles, BarChart3, Lock } from 'lucide-react'
import { LANDING_QUEST, LANDING_SHOPS } from '@/src/lib/mock/landing'
import { IllustrationTag } from './IllustrationTag'

const CARD = 'bg-card border-2 border-warmBorder rounded-card-lg p-7 sm:p-9 flex flex-col justify-between'
const CARD_SHADOW = { boxShadow: '6px 6px 0px rgba(16, 26, 43, 0.10)' }

export function TwoJourneysSection() {
  return (
    <section id="journeys" className="bg-paper py-20 md:py-28 border-t-2 border-warmBorder scroll-mt-20">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10">
        <div className="max-w-2xl mb-12 md:mb-16">
          <span className="text-xs font-bold tracking-[2px] uppercase text-teal block mb-3">Two sides of one lane</span>
          <h2 className="text-3xl md:text-[40px] md:leading-[48px] font-bold text-ink tracking-tight">
            Made for the people who walk the lane, and the shops that anchor it.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
          {/* For customers */}
          <article className={CARD} style={CARD_SHADOW}>
            <div>
              <span className="text-[11px] font-bold tracking-[2px] uppercase text-teal block mb-3">For customers</span>
              <h3 className="text-2xl sm:text-[30px] sm:leading-[38px] font-bold text-ink tracking-tight mb-3">Pay. Scan. Come again.</h3>
              <p className="text-base leading-relaxed text-muted mb-8">
                After you pay a small shop, scan its Phir Aana QR to collect a stamp. Your lane passport shows the shops you have
                visited and the ones still waiting to be found. No app to install.
              </p>

              <div className="rounded-card bg-paper p-4 sm:p-5 mb-8 border-2 border-warmBorder" aria-label="Drawing of the customer's lane passport">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold tracking-[2px] uppercase text-muted">Lane passport</span>
                  <IllustrationTag />
                </div>
                <div className="rounded-chip bg-card border-2 border-warmBorder p-3.5 mb-3">
                  <div className="flex items-center justify-between text-xs text-muted mb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                      <MapPin className="w-3.5 h-3.5 text-teal" />
                      On your lane
                    </span>
                    <span>{LANDING_SHOPS.length} shops</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {LANDING_SHOPS.map((s) => (
                      <div key={s.id} className={`rounded-chip p-2.5 border-2 ${s.collected ? 'bg-paper border-warmBorder' : 'bg-paper border-dashed border-dashedPin'}`}>
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-1.5 ${
                            s.collected ? 'bg-amber text-ink' : 'bg-card text-dashedPin border-2 border-dashed border-dashedPin'
                          }`}
                        >
                          {s.collected ? s.name[0] : '?'}
                        </div>
                        <p className="text-[11px] font-bold text-ink truncate">{s.collected ? s.name : 'Not yet visited'}</p>
                        <p className={`text-[10px] font-bold ${s.collected ? 'text-teal' : 'text-muted'}`}>{s.collected ? 'Stamped' : 'Find it'}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Stamp className="w-4 h-4 text-teal shrink-0" />
                    <span className="text-xs font-medium text-ink truncate">Collect 1 more stamp this week</span>
                  </div>
                  <div className="w-20 h-2 rounded-full bg-mapBlock overflow-hidden shrink-0">
                    <div className="h-full rounded-full bg-amber" style={{ width: `${(LANDING_QUEST.done / LANDING_QUEST.target) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
            <div>
              <Link href="/lane" className="inline-flex items-center justify-center px-6 h-14 rounded-btn text-base font-bold text-ink bg-card border-2 border-ink">
                See my lane map →
              </Link>
            </div>
          </article>

          {/* For shop owners */}
          <article className={CARD} style={CARD_SHADOW}>
            <div>
              <span className="text-[11px] font-bold tracking-[2px] uppercase text-teal block mb-3">For shop owners</span>
              <h3 className="text-2xl sm:text-[30px] sm:leading-[38px] font-bold text-ink tracking-tight mb-3">Know who to invite back today.</h3>
              <p className="text-base leading-relaxed text-muted mb-8">
                Scan your own Paytm QR to set up your shop. See stamps arrive live, and get a daily plan of up to three
                customers to message, each with the reason why. You tap send.
              </p>

              <div className="rounded-card bg-paper p-4 sm:p-5 mb-8 border-2 border-warmBorder" aria-label="Drawing of the shop owner's dashboard">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold tracking-[2px] uppercase text-muted">Today at my shop</span>
                  <IllustrationTag />
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { icon: Users, label: 'Live', text: 'Stamps as they happen' },
                    { icon: MapPin, label: 'Lane', text: 'Shown on nearby maps' },
                    { icon: BarChart3, label: 'Scoreboard', text: 'Who came back' },
                  ].map(({ icon: Icon, label, text }) => (
                    <div key={label} className="rounded-chip bg-card border-2 border-warmBorder p-3">
                      <div className="flex items-center gap-1.5 text-muted mb-1">
                        <Icon className="w-3.5 h-3.5 text-teal" />
                        <span className="text-[10px] font-bold uppercase tracking-[1px]">{label}</span>
                      </div>
                      <p className="text-xs font-bold text-ink">{text}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-chip bg-card border-2 border-warmBorder p-3.5 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-chip bg-amber/25 text-ink flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-[2px] uppercase text-teal">Today&apos;s plan</p>
                    <p className="text-xs leading-relaxed text-ink mt-0.5">
                      Invite regulars who have not come for a while, during your quiet afternoon hours. The reason is shown with
                      every message.
                    </p>
                    <p className="text-[11px] text-muted mt-1.5 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-teal" /> You tap send. Nothing goes out by itself.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <Link href="/merchant/new" className="inline-flex items-center justify-center px-6 h-14 rounded-btn text-base font-bold text-card bg-ink shadow-btn">
                Set up my shop →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
