import { organizations } from './organization.js';
import { delay } from './utils/delay.js';
import { checkWebsite, type WebsiteCheckReason } from './utils/checkWebsite.js';

const DELAY_BETWEEN_CHECKS_MS = 250;

type Problem = {
  slug: string;
  name: string;
  website: string;
  reason: WebsiteCheckReason;
  detail: string;
  status?: number;
};

const candidates = organizations.filter(
  (org): org is typeof org & { website: string } =>
    org.isActive && Boolean(org.website),
);

const problems: Problem[] = [];
let okCount = 0;

console.log(
  `Checking ${candidates.length} active organization website(s)...\n`,
);

for (const [index, org] of candidates.entries()) {
  const website = org.website;
  process.stdout.write(
    `[${index + 1}/${candidates.length}] ${org.slug} — ${website} ... `,
  );

  const result = await checkWebsite(website);

  if (result.ok === true) {
    okCount += 1;
    console.log(`OK (${result.status})`);
  } else {
    const failure = result;
    problems.push({
      slug: org.slug,
      name: org.name,
      website,
      reason: failure.reason,
      detail: failure.detail,
      status: failure.status,
    });
    console.log(`FAIL (${failure.reason}: ${failure.detail})`);
  }

  if (index < candidates.length - 1) {
    await delay(DELAY_BETWEEN_CHECKS_MS);
  }
}

console.log('\n--- Summary ---');
console.log(`Checked:  ${candidates.length}`);
console.log(`OK:       ${okCount}`);
console.log(`Problems: ${problems.length}`);

if (problems.length > 0) {
  console.log('\nOrganizations with unreachable or problematic websites:\n');
  for (const problem of problems) {
    const statusPart =
      problem.status !== undefined ? ` [HTTP ${problem.status}]` : '';
    console.log(
      `- ${problem.slug} (${problem.name})\n  ${problem.website}\n  ${problem.reason}${statusPart}: ${problem.detail}`,
    );
  }
  process.exitCode = 1;
} else {
  console.log('\nAll checked websites are reachable.');
}
