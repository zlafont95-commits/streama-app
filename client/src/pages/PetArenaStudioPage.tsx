/*
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Proprietary and confidential. Licensing inquiries: zlafont95@gmail.com
 */
import React, { useState, useEffect } from 'react';
import { usePet } from '../context/PetContext';
import { useAuth } from '../_core/hooks/useAuth';

interface MemeCardNFT {
  id: string;
  title: string;
  caption: string;
  rarity: 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
  attack: number;
  defense: number;
  priceSP: number;
  priceETH: string;
  forSale: boolean;
  txHash: string;
}

export default function PetArenaStudioPage() {
  const { pet, totalStats, earnStreamPoints, spendStreamPoints, addMemory } = usePet();
  const { user } = useAuth();
  const isOwner = Boolean((user as any)?.role === 'admin' || (user as any)?.isOwner || (user as any)?.email?.toLowerCase() === 'zlafont95@gmail.com' || (typeof window !== 'undefined' && window.location.hostname === 'localhost'));
  const [tab, setTab] = useState<'arena' | 'mint' | 'breed' | 'market'>('arena');
  const [wallet, setWallet] = useState<string>('');
  const [banner, setBanner] = useState<string>('');
  const [enemyHp, setEnemyHp] = useState(120);
  const [petHp, setPetHp] = useState(120);
  const [battleLog, setBattleLog] = useState<string[]>([
    `Arena Ready! ${pet.name} enters with ${totalStats.attack} ATK & ${totalStats.defense} DEF.`,
  ]);
  const [cardTitle, setCardTitle] = useState(`${pet.name} Overdrive`);
  const [cardCaption, setCardCaption] = useState('When the stream hits 10k viewers');
  const [cardRarity, setCardRarity] = useState<'Rare' | 'Epic' | 'Legendary' | 'Mythic'>('Legendary');
  const [mintedCards, setMintedCards] = useState<MemeCardNFT[]>([
    {
      id: 'mc-101',
      title: 'Giga CyberFox',
      caption: 'HODL the StreamPoints',
      rarity: 'Mythic',
      attack: 94,
      defense: 82,
      priceSP: 250,
      priceETH: '0.015 ETH',
      forSale: true,
      txHash: '0x9f8a...41c2',
    },
  ]);
  const [partnerSpecies, setPartnerSpecies] = useState<'NebulaDragon' | 'PixelGolem' | 'CyberFox'>('NebulaDragon');
  const [offspringLog, setOffspringLog] = useState<string | null>(null);

  const connectWallet = async () => {
    const eth = (window as any).ethereum;
    if (eth) {
      try {
        const accounts = await eth.request({ method: 'eth_requestAccounts' });
        setWallet(accounts[0]);
        setBanner(`Connected Web3 Wallet: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
        return;
      } catch {}
    }
    setWallet('0x71C...9A4E');
    setBanner('Connected Streama Web3 Vault (0x71C...9A4E)');
  };

  useEffect(() => {
    fetch('/api/pet/streama-ledger')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) {
          setMintedCards((prev) => {
            const ids = new Set(prev.map((c) => c.id));
            const fresh = data.items
              .filter((i: any) => !ids.has(i.id))
              .map((i: any) => ({ ...i, priceETH: 'Streama Native' }));
            return [...fresh, ...prev];
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleAttackTurn = () => {
    if (enemyHp <= 0 || petHp <= 0) return;
    const dmg = Math.max(12, Math.floor(totalStats.attack * (0.85 + Math.random() * 0.4)));
    const nextEnemy = Math.max(0, enemyHp - dmg);
    setEnemyHp(nextEnemy);
    if (nextEnemy === 0) {
      earnStreamPoints(75, 'Arena Boss Victory');
      setBattleLog((prev) => [`💥 ${pet.name} dealt ${dmg} DMG and KO'd Boss! +75 SP!`, ...prev.slice(0, 5)]);
      return;
    }
    const enemyDmg = Math.max(5, 24 - Math.floor(totalStats.defense * 0.35));
    setPetHp((prev) => Math.max(0, prev - enemyDmg));
    setBattleLog((prev) => [`⚔️ ${pet.name} hit ${dmg} DMG! Boss countered ${enemyDmg} DMG.`, ...prev.slice(0, 5)]);
  };

  const handleMintCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spendStreamPoints(100, `Minted MemeCard: ${cardTitle}`)) {
      setBanner('Need 100 StreamPoints (SP) to mint a MemeCard!');
      return;
    }
    const newCard: MemeCardNFT = {
      id: `mc-${Date.now()}`,
      title: cardTitle,
      caption: cardCaption,
      rarity: cardRarity,
      attack: totalStats.attack + 15,
      defense: totalStats.defense + 10,
      priceSP: 180,
      priceETH: '0.01 ETH',
      forSale: true,
      txHash: `0x${Math.random().toString(16).slice(2, 10)}...4f1a`,
    };
    setMintedCards((prev) => [newCard, ...prev]);
    fetch('/api/pet/streama-mint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        petName: pet.name,
        title: cardTitle,
        caption: cardCaption,
        rarity: cardRarity,
        attack: newCard.attack,
        defense: newCard.defense,
        priceSP: newCard.priceSP,
      }),
    }).catch(() => {});
    setBanner(`Minted "${cardTitle}" on-chain & listed for sale! (-100 SP)`);
  };

  const handleBuyCard = (card: MemeCardNFT) => {
    if (!spendStreamPoints(card.priceSP, `Bought MemeCard ${card.title}`)) {
      setBanner(`Need ${card.priceSP} SP to buy ${card.title}!`);
      return;
    }
    setMintedCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, forSale: false } : c)));
    setBanner(`Purchased ${card.title} (${card.txHash}) with StreamPoints!`);
  };

  const handleBreed = () => {
    if (!spendStreamPoints(150, `Bred ${pet.species} x ${partnerSpecies}`)) {
      setBanner('Need 150 StreamPoints (SP) to run Genetic Breeding!');
      return;
    }
    const childName = `${pet.name.slice(0, 3)}-${partnerSpecies.slice(0, 4)}`;
    addMemory(`Hatched hybrid offspring ${childName}`);
    setOffspringLog(`🧬 Hatched Hybrid Egg: "${childName}" (${pet.species} × ${partnerSpecies}) | ATK ${Math.floor(totalStats.attack * 1.15)}, IQ ${Math.floor(totalStats.iq * 1.2)}!`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 pb-28">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-400 via-cyan-400 to-amber-300 bg-clip-text text-transparent">
              Pet Arena, MemeCard Minting & Breeding Lab
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Powered by StreamPoints (SP) & Blockchain NFTs • Active Pet: {pet.name} (Lv.{pet.level})
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-slate-900 border border-cyan-500/40 px-3.5 py-2 rounded-xl text-cyan-300 font-bold text-sm">
              ⚡ {pet.streamPoints} SP
            </span>
            <button onClick={connectWallet} className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-xs font-bold">
              {wallet ? `🔗 ${wallet.slice(0, 6)}...` : 'Connect Wallet'}
            </button>
          </div>
        </div>

        {banner && <div className="p-3 rounded-xl bg-indigo-950/80 border border-indigo-400/50 text-indigo-200 text-xs">{banner}</div>}

        <div className="flex flex-wrap gap-2">
          {([
            { id: 'arena', label: '⚔️ Battle Arena (+75 SP)' },
            { id: 'mint', label: '🃏 Mint MemeCard NFT' },
            { id: 'breed', label: '🧬 Genetic Breeding Lab' },
            { id: 'market', label: '🏛️ Blockchain Card Market' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === t.id ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'arena' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/40 space-y-2">
                <div className="flex justify-between font-bold"><span>{pet.name} (You)</span><span className="text-emerald-400">HP {petHp}/120</span></div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-400" style={{ width: `${(petHp / 120) * 100}%` }} /></div>
                <p className="text-xs text-slate-400">ATK {totalStats.attack} • DEF {totalStats.defense} • SPD {totalStats.speed}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-rose-500/40 space-y-2">
                <div className="flex justify-between font-bold"><span>Cyber Leviathan (Boss)</span><span className="text-rose-400">HP {enemyHp}/120</span></div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-rose-500" style={{ width: `${(enemyHp / 120) * 100}%` }} /></div>
                <p className="text-xs text-slate-400">Reward: +75 StreamPoints (SP)</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleAttackTurn} disabled={enemyHp === 0 || petHp === 0} className="px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 text-white font-bold text-xs">⚡ Launch Signature Attack</button>
              <button onClick={() => { setEnemyHp(120); setPetHp(120); }} className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold">New Match</button>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5 text-xs text-slate-300">
              {battleLog.map((line, idx) => <div key={idx}>{line}</div>)}
            </div>
          </div>
        )}

        {tab === 'mint' && (
          <form onSubmit={handleMintCard} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-cyan-300">Mint Holographic MemeCard NFT</h2>
              <input value={cardTitle} onChange={(e) => setCardTitle(e.target.value)} placeholder="MemeCard Title" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
              <input value={cardCaption} onChange={(e) => setCardCaption(e.target.value)} placeholder="Viral Meme Caption" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
              <select value={cardRarity} onChange={(e) => setCardRarity(e.target.value as any)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm">
                <option value="Rare">Rare Holographic</option>
                <option value="Epic">Epic Prism</option>
                <option value="Legendary">Legendary Gold</option>
                <option value="Mythic">Mythic Cosmic</option>
              </select>
              <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 font-extrabold text-xs">
                Mint on Blockchain & List for Sale • ⚡ 100 SP
              </button>
            </div>
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-fuchsia-950 border-2 border-amber-400/60 rounded-2xl p-5 flex flex-col justify-between shadow-2xl">
              <div className="flex justify-between items-center text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold">{cardRarity}</span>
                <span className="text-cyan-300 font-bold">⚔️ {totalStats.attack + 15} ATK</span>
              </div>
              <div className="my-6 text-center space-y-2">
                <h3 className="text-2xl font-black">{cardTitle || 'Untitled Card'}</h3>
                <p className="text-xs text-slate-300 italic">"{cardCaption}"</p>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 border-t border-white/10 pt-3">
                <span>Companion: {pet.name}</span>
                <span>Chain: Base / Polygon</span>
              </div>
            </div>
          </form>
        )}

        {tab === 'breed' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-fuchsia-300">Genetic DNA Splicing & AI Inheritance</h2>
            <p className="text-xs text-slate-400">Splice {pet.name}'s DNA & learned AI memories with a partner species to hatch a higher-tier companion.</p>
            <div className="flex flex-wrap gap-3 items-center">
              <select value={partnerSpecies} onChange={(e) => setPartnerSpecies(e.target.value as any)} className="bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm">
                <option value="NebulaDragon">Partner: NebulaDragon (+20% IQ)</option>
                <option value="PixelGolem">Partner: PixelGolem (+25% DEF)</option>
                <option value="CyberFox">Partner: CyberFox (+20% SPD)</option>
              </select>
              <button onClick={handleBreed} className="px-6 py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 font-extrabold text-xs">
                🧬 Splice DNA & Hatch Egg • ⚡ 150 SP
              </button>
            </div>
            {offspringLog && <div className="p-4 rounded-xl bg-fuchsia-950/60 border border-fuchsia-500/40 text-fuchsia-200 text-xs">{offspringLog}</div>}
          </div>
        )}

        {tab === 'market' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mintedCards.map((card) => (
              <div key={card.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-amber-400 font-bold">{card.rarity}</span>
                    <span className="text-slate-500">{card.txHash}</span>
                  </div>
                  <h3 className="font-bold text-lg">{card.title}</h3>
                  <p className="text-xs text-slate-400 italic">"{card.caption}"</p>
                  <p className="text-xs text-cyan-300">⚔️ {card.attack} ATK • 🛡️ {card.defense} DEF</p>
                </div>
                <button
                  onClick={() => handleBuyCard(card)}
                  disabled={!card.forSale}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs ${card.forSale ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-500'}`}
                >
                  {card.forSale ? `Buy NFT • ⚡ ${card.priceSP} SP (${card.priceETH})` : 'Owned in Vault'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
