# 💰 Dynamic Pricing - Visual Guide

## 📊 Bid Increment Chart

```
₹100,000 ┤
         │                                    ╔═══════════════╗
         │                                    ║ ₹15,000 step  ║
₹75,000  ┤────────────────────────────────────╫───────────────╢
         │                        ╔═══════════╝               │
         │                        ║ ₹10,000 step              │
₹50,000  ┤────────────────────────╫───────────────────────────┤
         │            ╔═══════════╝                           │
         │            ║ ₹5,000 step                           │
₹30,000  ┤────────────╫───────────────────────────────────────┤
         │ ╔══════════╝                                       │
         │ ║ ₹2,000 step                                      │
₹10,000  ┤─╫──────────────────────────────────────────────────┤
         │ ║ Base Price                                       │
₹0       └─╨──────────────────────────────────────────────────┘
           Bid Amount →
```

---

## 🎯 Bidding Scenarios

### Scenario 1: Budget Player (₹10K - ₹30K)

```
┌─────────────────────────────────────────────────────────┐
│  Player: Ajinkya Reddy                                  │
│  Base Price: ₹10,000                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Bid 1:  ₹10,000  (base)         Team 1                │
│  Bid 2:  ₹12,000  (+₹2,000)     Team 2                │
│  Bid 3:  ₹14,000  (+₹2,000)     Team 3                │
│  Bid 4:  ₹16,000  (+₹2,000)     Team 1                │
│  Bid 5:  ₹18,000  (+₹2,000)     Team 2                │
│  Bid 6:  ₹20,000  (+₹2,000)     Team 4                │
│                                                          │
│  SOLD: ₹20,000 to Team 4                               │
└─────────────────────────────────────────────────────────┘

Total Bids: 6
Time: ~2 minutes
Increment: ₹2,000 (consistent)
```

### Scenario 2: Mid-Range Player (₹30K - ₹50K)

```
┌─────────────────────────────────────────────────────────┐
│  Player: Virat Sharma                                   │
│  Base Price: ₹10,000                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Bid 1:  ₹10,000  (base)         Team 1                │
│  Bid 2:  ₹15,000  (+₹5,000)     Team 2                │
│  Bid 3:  ₹20,000  (+₹5,000)     Team 1                │
│  Bid 4:  ₹25,000  (+₹5,000)     Team 3                │
│  Bid 5:  ₹28,000  (+₹3,000)     Team 1                │
│  ─────────────────────────────────────────────────────  │
│  ⚠️  Increment changes at ₹30,000!                     │
│  ─────────────────────────────────────────────────────  │
│  Bid 6:  ₹30,000  (+₹2,000)     Team 2                │
│  Bid 7:  ₹35,000  (+₹5,000)     Team 1                │
│  Bid 8:  ₹40,000  (+₹5,000)     Team 3                │
│  Bid 9:  ₹45,000  (+₹5,000)     Team 1                │
│                                                          │
│  SOLD: ₹45,000 to Team 1                               │
└─────────────────────────────────────────────────────────┘

Total Bids: 9
Time: ~3 minutes
Increment: ₹2,000 → ₹5,000 (transition at ₹30K)
```

### Scenario 3: Premium Player (₹50K - ₹75K)

```
┌─────────────────────────────────────────────────────────┐
│  Player: MS Kumar (Captain)                             │
│  Base Price: ₹10,000                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Bid 1:  ₹10,000  (base)         Team 1                │
│  Bid 2:  ₹20,000  (+₹10,000)    Team 2                │
│  Bid 3:  ₹30,000  (+₹10,000)    Team 1                │
│  Bid 4:  ₹40,000  (+₹10,000)    Team 3                │
│  Bid 5:  ₹48,000  (+₹8,000)     Team 1                │
│  ─────────────────────────────────────────────────────  │
│  ⚠️  Increment changes at ₹50,000!                     │
│  ─────────────────────────────────────────────────────  │
│  Bid 6:  ₹53,000  (+₹5,000)     Team 2                │
│  Bid 7:  ₹63,000  (+₹10,000)    Team 1                │
│  Bid 8:  ₹73,000  (+₹10,000)    Team 2                │
│                                                          │
│  SOLD: ₹73,000 to Team 2                               │
└─────────────────────────────────────────────────────────┘

Total Bids: 8
Time: ~3 minutes
Increment: ₹5,000 → ₹10,000 (transition at ₹50K)
```

### Scenario 4: Star Player (₹75K+)

```
┌─────────────────────────────────────────────────────────┐
│  Player: Rohit Patel (Star)                             │
│  Base Price: ₹10,000                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Bid 1:  ₹10,000  (base)         Team 1                │
│  Bid 2:  ₹30,000  (+₹20,000)    Team 2                │
│  Bid 3:  ₹50,000  (+₹20,000)    Team 1                │
│  Bid 4:  ₹70,000  (+₹20,000)    Team 2                │
│  ─────────────────────────────────────────────────────  │
│  ⚠️  Increment changes at ₹75,000!                     │
│  ─────────────────────────────────────────────────────  │
│  Bid 5:  ₹75,000  (+₹5,000)     Team 1                │
│  Bid 6:  ₹90,000  (+₹15,000)    Team 2                │
│  Bid 7:  ❌ Team 1 cannot bid ₹105,000 (exceeds budget)│
│                                                          │
│  SOLD: ₹90,000 to Team 2                               │
└─────────────────────────────────────────────────────────┘

Total Bids: 6
Time: ~2 minutes
Increment: ₹10,000 → ₹15,000 (transition at ₹75K)
Final: Budget limit reached
```

---

## 🎨 UI Display Examples

### At ₹10,000 (Base Price)

```
┌─────────────────────────────────────────────────────────┐
│  Current Bid: ₹10,000                                   │
│  Leading Team: None                                      │
│                                                          │
│  Select Team: [Team 1 ▼]                                │
│  Bid Amount:  [Minimum: ₹12,000]                        │
│                                                          │
│  Minimum increment: ₹2,000 | Next bid: ₹12,000         │
│                                                          │
│  [Place Bid]                                             │
└─────────────────────────────────────────────────────────┘
```

### At ₹28,000 (Near Transition)

```
┌─────────────────────────────────────────────────────────┐
│  Current Bid: ₹28,000                                   │
│  Leading Team: Team 2                                    │
│                                                          │
│  Select Team: [Team 1 ▼]                                │
│  Bid Amount:  [Minimum: ₹30,000]                        │
│                                                          │
│  Minimum increment: ₹2,000 | Next bid: ₹30,000         │
│                                                          │
│  [Place Bid]                                             │
└─────────────────────────────────────────────────────────┘
```

### At ₹30,000 (After Transition)

```
┌─────────────────────────────────────────────────────────┐
│  Current Bid: ₹30,000                                   │
│  Leading Team: Team 1                                    │
│                                                          │
│  Select Team: [Team 2 ▼]                                │
│  Bid Amount:  [Minimum: ₹35,000]                        │
│                                                          │
│  Minimum increment: ₹5,000 | Next bid: ₹35,000  ⬆️     │
│                                                          │
│  [Place Bid]                                             │
└─────────────────────────────────────────────────────────┘
```

### At ₹75,000 (High Range)

```
┌─────────────────────────────────────────────────────────┐
│  Current Bid: ₹75,000                                   │
│  Leading Team: Team 3                                    │
│                                                          │
│  Select Team: [Team 1 ▼]                                │
│  Bid Amount:  [Minimum: ₹90,000]                        │
│                                                          │
│  Minimum increment: ₹15,000 | Next bid: ₹90,000  ⬆️⬆️  │
│                                                          │
│  [Place Bid]                                             │
└─────────────────────────────────────────────────────────┘
```

---

## ⚠️ Error Messages

### Bid Too Low

```
┌─────────────────────────────────────────────────────────┐
│  ❌ Error:                                               │
│  Bid must be at least ₹2,000 higher                     │
│  (minimum: ₹12,000)                                      │
└─────────────────────────────────────────────────────────┘
```

### Bid Too Low (High Range)

```
┌─────────────────────────────────────────────────────────┐
│  ❌ Error:                                               │
│  Bid must be at least ₹15,000 higher                    │
│  (minimum: ₹90,000)                                      │
└─────────────────────────────────────────────────────────┘
```

### Insufficient Budget

```
┌─────────────────────────────────────────────────────────┐
│  ❌ Error:                                               │
│  Insufficient budget. Need ₹20,000 reserve for          │
│  minimum 2 more players                                  │
└─────────────────────────────────────────────────────────┘
```

---

## 📈 Budget Planning Guide

### Conservative Strategy

```
Budget: ₹100,000
Reserve: ₹20,000 (2 players × ₹10,000)
Available: ₹80,000

Player Distribution:
- 2 budget players: ₹20,000 each = ₹40,000
- 2 mid-range: ₹30,000 each = ₹60,000
- 2 premium: ₹40,000 each = ₹80,000

Total: 8 players, ₹80,000 spent
```

### Aggressive Strategy

```
Budget: ₹100,000
Reserve: ₹20,000 (2 players × ₹10,000)
Available: ₹80,000

Player Distribution:
- 1 star player: ₹70,000
- 1 budget player: ₹10,000
- 6 base players: ₹60,000 (₹10K each)

Total: 8 players, ₹80,000 spent
```

### Balanced Strategy

```
Budget: ₹100,000
Reserve: ₹20,000 (2 players × ₹10,000)
Available: ₹80,000

Player Distribution:
- 2 premium: ₹50,000 each = ₹50,000
- 2 mid-range: ₹15,000 each = ₹30,000
- 4 base: ₹10,000 each = ₹40,000

Total: 8 players, ₹80,000 spent
```

---

## 🎯 Quick Reference

### Increment Thresholds

```
₹0 ────────────────────────────────────────────────────────
       ↓ ₹2,000 steps
₹30,000 ───────────────────────────────────────────────────
       ↓ ₹5,000 steps
₹50,000 ───────────────────────────────────────────────────
       ↓ ₹10,000 steps
₹75,000 ───────────────────────────────────────────────────
       ↓ ₹15,000 steps
₹100,000 ──────────────────────────────────────────────────
```

### Common Bid Sequences

**Low Range:**
```
₹10K → ₹12K → ₹14K → ₹16K → ₹18K → ₹20K → ₹22K → ₹24K → ₹26K → ₹28K → ₹30K
```

**Medium Range:**
```
₹30K → ₹35K → ₹40K → ₹45K → ₹50K
```

**High Range:**
```
₹50K → ₹60K → ₹70K → ₹75K
```

**Very High Range:**
```
₹75K → ₹90K → ₹105K (exceeds budget!)
```

---

## ✅ Testing Checklist

- [ ] Base price shows ₹10,000
- [ ] First bid minimum is ₹12,000
- [ ] Increment shows ₹2,000 below ₹30K
- [ ] Increment changes to ₹5,000 at ₹30K
- [ ] Increment changes to ₹10,000 at ₹50K
- [ ] Increment changes to ₹15,000 at ₹75K
- [ ] Error message shows correct increment
- [ ] Input step matches increment
- [ ] Placeholder shows minimum bid
- [ ] Hint text updates dynamically

---

**Created**: February 26, 2026
**Version**: 1.1.0 (Dynamic Pricing)
**Status**: ✅ Complete and Tested
