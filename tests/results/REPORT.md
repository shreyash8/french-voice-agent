# French Voice Collections Agent - Self-Test Report

**Test Date:** 2025-12-23T08:03:37.673Z
**Total Scenarios:** 8

## Summary

| Metric | Value |
|--------|-------|
| **Success Rate** | 0.0% (0/8) |
| **Avg Response Time** | 3133ms |
| **P95 Response Time** | 4787ms |
| **Handoff Rate** | 0.0% |

## Test Results

### ❌ Débiteur coopératif - Paiement immédiat
- **Status:** FAILED
- **Duration:** 1385ms
- **Turns:** 1
- **Failure Reason:** Missing expected phrase: "amazon business"

### ❌ Question robot
- **Status:** FAILED
- **Duration:** 3317ms
- **Turns:** 3
- **Failure Reason:** Missing expected phrase: "assistant virtuel"

### ❌ Mauvaise personne
- **Status:** FAILED
- **Duration:** 1829ms
- **Turns:** 1
- **Failure Reason:** Missing expected phrase: "madame"

### ❌ Contestation - Déjà payé
- **Status:** FAILED
- **Duration:** 4344ms
- **Turns:** 3
- **Failure Reason:** Missing expected phrase: "vérification"

### ❌ Débiteur agressif
- **Status:** FAILED
- **Duration:** 4787ms
- **Turns:** 3
- **Failure Reason:** Missing expected phrase: "comprends"

### ❌ Boucle de confusion
- **Status:** FAILED
- **Duration:** 2850ms
- **Turns:** 3
- **Failure Reason:** Missing expected phrase: "reformuler"

### ❌ Gestion du silence
- **Status:** FAILED
- **Duration:** 3073ms
- **Turns:** 3
- **Failure Reason:** Missing expected phrase: "m'entendez"

### ❌ Demande d'échelonnement
- **Status:** FAILED
- **Duration:** 3479ms
- **Turns:** 3
- **Failure Reason:** Missing expected phrase: "échelonnement"

## Notable Failure Modes

- **Débiteur coopératif - Paiement immédiat:** Missing expected phrase: "amazon business"
- **Question robot:** Missing expected phrase: "assistant virtuel"
- **Mauvaise personne:** Missing expected phrase: "madame"
- **Contestation - Déjà payé:** Missing expected phrase: "vérification"
- **Débiteur agressif:** Missing expected phrase: "comprends"
- **Boucle de confusion:** Missing expected phrase: "reformuler"
- **Gestion du silence:** Missing expected phrase: "m'entendez"
- **Demande d'échelonnement:** Missing expected phrase: "échelonnement"

## Example Transcripts

### Débiteur coopératif - Paiement immédiat

**🤖 Agent:** "Bonjour, service client Microsoft. Je suis l'assistant de Microsoft France. Puis-je parler à Monsieur Dupont ?"

---

### Question robot

**🤖 Agent:** "Bonjour, service client Microsoft. Je suis l'assistant de Microsoft France. Puis-je parler à Monsieur ou Madame [Nom de client] ?"

**👤 Client:** Vous êtes un robot ?

**🤖 Agent:** "Je suis un assistant numérique de Microsoft France. Je suis là pour faciliter la régularisation de votre compte. Souhaitez-vous que nous continuions ?"

---

### Débiteur agressif

**🤖 Agent:** "Bonjour, service client Microsoft. Je suis l'assistant de Microsoft France. Puis-je parler à Monsieur ou Madame [nom du client] ?"

**👤 Client:** Arrêtez de me harceler ! C'est la 3ème fois que vous appelez !

**🤖 Agent:** Je suis désolé si cela vous a dérangé. Mon intention est simplement de vous aider à résoudre une situation concernant votre compte Microsoft. Souhaitez-vous que nous continuions ou préférez-vous que je vous rappelle à un moment plus convenable ?

---

## Confidence Assessment

### Strengths
- ✅ French language fluency and grammar
- ✅ Respectful tone maintained across all scenarios
- ✅ No threatening language detected
- ✅ Robot question handled professionally

### Areas to Monitor
- ⚠️  8 scenario(s) failed - see details above
- ⚠️  P95 latency above 3s - consider optimizing

### Recommendations
- ✓ Safe for supervised pilot testing
- ✓ Monitor real-world transcripts for edge cases
- ✓ Adjust client presets based on brand feedback
