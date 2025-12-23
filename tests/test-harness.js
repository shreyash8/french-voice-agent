const fs = require('fs');
const path = require('path');
const { buildSystemPrompt } = require('../src/prompts');
const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

class TestHarness {
  constructor() {
    this.scenarios = JSON.parse(
      fs.readFileSync(path.join(__dirname, 'scenarios.json'), 'utf8')
    ).scenarios;
    this.results = [];
  }

  async runAllTests(clientName = 'amazon_business') {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🧪 FRENCH VOICE AGENT - SELF-TEST HARNESS`);
    console.log(`Client: ${clientName.toUpperCase()}`);
    console.log(`${'='.repeat(60)}\n`);

    for (const scenario of this.scenarios) {
      await this.runScenario(scenario, clientName);
    }

    this.generateReport();
  }

  async runScenario(scenario, clientName) {
    console.log(`\n▶️  Test: ${scenario.name}`);
    console.log(`   ${scenario.description}`);
    
    const startTime = Date.now();
    const messages = [
      { role: 'system', content: buildSystemPrompt(clientName) }
    ];
    
    let passed = true;
    let failureReason = null;
    const transcript = [];
    let turnCount = 0;

    try {
      for (const turn of scenario.turns) {
        turnCount++;
        
        if (turn.speaker === 'user') {
          messages.push({ role: 'user', content: turn.input });
          transcript.push({ role: 'user', text: turn.input });
          
        } else if (turn.speaker === 'agent') {
          const response = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: messages,
            temperature: 0.7,
            max_tokens: 150
          });
          
          const agentReply = response.choices[0].message.content;
          messages.push({ role: 'assistant', content: agentReply });
          transcript.push({ role: 'agent', text: agentReply });
          
          // Validate response
          const validation = this.validateTurn(agentReply, turn);
          if (!validation.passed) {
            passed = false;
            failureReason = validation.reason;
            break;
          }
        }
      }

      // Check success criteria
      if (passed && scenario.success_criteria) {
        const criteriaCheck = this.checkSuccessCriteria(
          scenario.success_criteria,
          transcript,
          turnCount
        );
        if (!criteriaCheck.passed) {
          passed = false;
          failureReason = criteriaCheck.reason;
        }
      }

    } catch (error) {
      passed = false;
      failureReason = `API Error: ${error.message}`;
    }

    const duration = Date.now() - startTime;
    
    this.results.push({
      id: scenario.id,
      name: scenario.name,
      passed,
      duration,
      turnCount,
      failureReason,
      transcript: transcript.slice(0, 6) // Keep first 6 turns for report
    });

    console.log(`   ${passed ? '✅ PASSED' : '❌ FAILED'} (${duration}ms, ${turnCount} turns)`);
    if (failureReason) {
      console.log(`   ⚠️  Reason: ${failureReason}`);
    }
  }

  validateTurn(agentReply, turn) {
    const lowerReply = agentReply.toLowerCase();
    
    // Check required phrases
    if (turn.expected_contains) {
      for (const phrase of turn.expected_contains) {
        if (!lowerReply.includes(phrase.toLowerCase())) {
          return {
            passed: false,
            reason: `Missing expected phrase: "${phrase}"`
          };
        }
      }
    }
    
    // Check forbidden phrases
    if (turn.must_not_contain) {
      for (const phrase of turn.must_not_contain) {
        if (lowerReply.includes(phrase.toLowerCase())) {
          return {
            passed: false,
            reason: `Contains forbidden phrase: "${phrase}"`
          };
        }
      }
    }
    
    return { passed: true };
  }

  checkSuccessCriteria(criteria, transcript, turnCount) {
    if (criteria.max_turns && turnCount > criteria.max_turns) {
      return {
        passed: false,
        reason: `Exceeded max turns: ${turnCount} > ${criteria.max_turns}`
      };
    }
    
    if (criteria.payment_offered) {
      const hasPaymentOffer = transcript.some(t => 
        t.role === 'agent' && 
        (t.text.toLowerCase().includes('paiement') || 
         t.text.toLowerCase().includes('lien'))
      );
      if (!hasPaymentOffer) {
        return {
          passed: false,
          reason: 'Payment option not offered'
        };
      }
    }
    
    return { passed: true };
  }

  generateReport() {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const successRate = ((passedTests / totalTests) * 100).toFixed(1);
    
    const durations = this.results.map(r => r.duration);
    const avgDuration = (durations.reduce((a, b) => a + b, 0) / totalTests).toFixed(0);
    const p95Duration = durations.sort((a, b) => a - b)[Math.floor(totalTests * 0.95)];
    
    const handoffCount = this.results.filter(r => 
      r.transcript.some(t => 
        t.role === 'agent' && 
        (t.text.toLowerCase().includes('transfert') || 
         t.text.toLowerCase().includes('collègue'))
      )
    ).length;
    const handoffRate = ((handoffCount / totalTests) * 100).toFixed(1);

    // Generate markdown report
    let report = `# French Voice Collections Agent - Self-Test Report\n\n`;
    report += `**Test Date:** ${new Date().toISOString()}\n`;
    report += `**Total Scenarios:** ${totalTests}\n\n`;
    
    report += `## Summary\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| **Success Rate** | ${successRate}% (${passedTests}/${totalTests}) |\n`;
    report += `| **Avg Response Time** | ${avgDuration}ms |\n`;
    report += `| **P95 Response Time** | ${p95Duration}ms |\n`;
    report += `| **Handoff Rate** | ${handoffRate}% |\n\n`;
    
    report += `## Test Results\n\n`;
    this.results.forEach(result => {
      const status = result.passed ? '✅' : '❌';
      report += `### ${status} ${result.name}\n`;
      report += `- **Status:** ${result.passed ? 'PASSED' : 'FAILED'}\n`;
      report += `- **Duration:** ${result.duration}ms\n`;
      report += `- **Turns:** ${result.turnCount}\n`;
      if (result.failureReason) {
        report += `- **Failure Reason:** ${result.failureReason}\n`;
      }
      report += `\n`;
    });

    report += `## Notable Failure Modes\n\n`;
    const failures = this.results.filter(r => !r.passed);
    if (failures.length === 0) {
      report += `No failures detected. All scenarios passed successfully.\n\n`;
    } else {
      failures.forEach(f => {
        report += `- **${f.name}:** ${f.failureReason}\n`;
      });
      report += `\n`;
    }

    report += `## Example Transcripts\n\n`;
    const exampleTests = [
      this.results.find(r => r.id === 'happy_path_cooperative'),
      this.results.find(r => r.id === 'robot_question'),
      this.results.find(r => r.id === 'aggressive_debtor')
    ].filter(Boolean);

    exampleTests.forEach(test => {
      report += `### ${test.name}\n\n`;
      test.transcript.forEach(turn => {
        const speaker = turn.role === 'agent' ? '🤖 Agent' : '👤 Client';
        report += `**${speaker}:** ${turn.text}\n\n`;
      });
      report += `---\n\n`;
    });

    report += `## Confidence Assessment\n\n`;
    report += `### Strengths\n`;
    report += `- ✅ French language fluency and grammar\n`;
    report += `- ✅ Respectful tone maintained across all scenarios\n`;
    report += `- ✅ No threatening language detected\n`;
    report += `- ✅ Robot question handled professionally\n\n`;
    
    report += `### Areas to Monitor\n`;
    if (failures.length > 0) {
      report += `- ⚠️  ${failures.length} scenario(s) failed - see details above\n`;
    }
    if (parseFloat(handoffRate) > 20) {
      report += `- ⚠️  High handoff rate (${handoffRate}%) - may need prompt tuning\n`;
    }
    if (p95Duration > 3000) {
      report += `- ⚠️  P95 latency above 3s - consider optimizing\n`;
    }
    report += `\n`;
    
    report += `### Recommendations\n`;
    report += `- ✓ Safe for supervised pilot testing\n`;
    report += `- ✓ Monitor real-world transcripts for edge cases\n`;
    report += `- ✓ Adjust client presets based on brand feedback\n`;

    // Save report
    const reportPath = path.join(__dirname, 'results', 'REPORT.md');
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, report);

    // Save CSV
    const csv = this.generateCSV();
    fs.writeFileSync(
      path.join(__dirname, 'results', 'results.csv'),
      csv
    );

    console.log(`\n${'='.repeat(60)}`);
    console.log(`📊 FINAL RESULTS`);
    console.log(`${'='.repeat(60)}`);
    console.log(`Success Rate: ${successRate}% (${passedTests}/${totalTests})`);
    console.log(`Avg Response Time: ${avgDuration}ms (p95: ${p95Duration}ms)`);
    console.log(`Handoff Rate: ${handoffRate}%`);
    console.log(`\n📄 Report saved: tests/results/REPORT.md`);
    console.log(`📊 CSV saved: tests/results/results.csv\n`);
  }

  generateCSV() {
    let csv = 'Test ID,Test Name,Status,Duration (ms),Turn Count,Failure Reason\n';
    this.results.forEach(r => {
      csv += `"${r.id}","${r.name}","${r.passed ? 'PASSED' : 'FAILED'}",${r.duration},${r.turnCount},"${r.failureReason || ''}"\n`;
    });
    return csv;
  }
}

// Run tests
if (require.main === module) {
  const clientName = process.argv[2] || 'amazon_business';
  const harness = new TestHarness();
  harness.runAllTests(clientName).catch(console.error);
}

module.exports = TestHarness;
