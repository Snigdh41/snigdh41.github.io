export const logSecretsInsight = {
  "slug": "github-actions-log-secrets-response",
  "category": "Application Security",
  "title": "GitHub Actions Log Secrets: From Alert to Verified Recovery",
  "excerpt": "New workflow-log scanning helps find exposed credentials. Build a coverage record and response drill that distinguishes masking, detection, rotation, and recovery.",
  "metaDescription": "A practical guide to GitHub Actions workflow-log secret scanning: coverage limits, credential rotation, safe response exercises, and evidence for incident closure.",
  "date": "Dec 12, 2026",
  "dateISO": "2026-12-12",
  "sourcesChecked": "December 12, 2026",
  "readTime": "5 min read",
  "tags": [
    "GitHub Actions",
    "Application Security",
    "Incident Response",
    "DevSecOps"
  ],
  "summary": "A secret-scanning alert is the start of a response, not proof that a credential is contained. Record what was scanned, invalidate the exposed access, and verify recovery without copying secrets into tickets.",
  "editorialNote": "This is a sourced operational guide and proposed tabletop exercise. No credentials were exposed and no enterprise scanning feature was enabled or tested for this article. Product coverage and licensing should be checked against current documentation.",
  "sources": [
    {
      "title": "GitHub: Workflow-log secret scanning generally available (December 8, 2026)",
      "url": "https://blog.github.com/changelog/2026-12-08-secret-scanning-alerts-for-github-actions-workflow-logs/"
    },
    {
      "title": "GitHub Docs: Secret scanning and workflow-log coverage",
      "url": "https://docs.github.com/en/enterprise-cloud@latest/code-security/concepts/secret-security/secret-scanning"
    },
    {
      "title": "GitHub Docs: Using secrets in GitHub Actions",
      "url": "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets"
    }
  ],
  "content": [
    {
      "type": "h2",
      "text": "Start with coverage, not an empty dashboard"
    },
    {
      "type": "p",
      "text": "GitHub announced general availability of secret-scanning alerts for Actions workflow logs on December 8. The release is available to GitHub Enterprise Cloud customers with Secret Protection or Advanced Security. It is opt-in, applies to repositories with secret scanning enabled, and is not included in free public-repository secret scanning. An empty dashboard therefore needs a coverage check before anyone interprets it as reassurance."
    },
    {
      "type": "p",
      "text": "My suggested coverage record is deliberately small: repository, workflow, enterprise policy status, repository scanning status, enablement time, run completion time, credential families in use, and an accountable responder. Keep unsupported or unverified coverage visible instead of turning it into a green status."
    },
    {
      "type": "h2",
      "text": "Separate masking, detection, and containment"
    },
    {
      "type": "p",
      "text": "Actions masking already redacts certain sensitive values before logs are stored. The new alerts identify supported secrets that remain visible; alerts do not remove them. Treat these as different controls: masking reduces disclosure, detection identifies an exposure, and revocation or rotation addresses the credential's continuing ability to grant access."
    },
    {
      "type": "p",
      "text": "GitHub documents several boundaries for workflow-log scanning: it scans new runs after completion, not historical logs; it detects provider patterns, not generic, custom, or AI-detected secrets; and masked values do not generate alerts. Private and internal repositories have a limit of ten alerts per secret type per workflow, including closed alerts. Public repositories do not have that limit."
    },
    {
      "type": "p",
      "text": "Use location:actions-logs to filter the repository's secret-scanning alerts. One alert can reference several jobs or runs. Count affected locations when scoping the incident; an alert count alone is not an exposure count."
    },
    {
      "type": "h2",
      "text": "A response record that does not spread the secret"
    },
    {
      "type": "p",
      "text": "I would open a restricted incident record with references rather than copied credentials. A useful first entry contains the run and job identifiers, the relevant log location, credential issuer, permission scope, responsible service, first known exposure time, and status of containment. Do not paste the log excerpt into a broadly visible ticket merely to prove that the alert exists."
    },
    {
      "type": "ul",
      "items": [
        "Invalidate the exposed credential through its issuer and coordinate replacement with the service owner. Record the identifier and timestamp of the change without recording the credential value.",
        "Review the referenced locations and other relevant runs of the same workflow. Keep the unreviewed time window explicit, particularly before scanning was enabled.",
        "Check issuer-side access evidence for the exposure window. Separate confirmed use, suspicious activity, and unavailable telemetry.",
        "Fix the step that emits sensitive output, then verify that the intended deployment or integration still works with the replacement credential."
      ]
    },
    {
      "type": "p",
      "text": "Deleting a log, closing an alert, and restoring a working deployment answer different questions. A closure record should explain which access was invalidated, which workloads recovered, which locations were reviewed, and which uncertainty remains. Follow the organization's evidence-retention process before removing exposed log material."
    },
    {
      "type": "h2",
      "text": "Rehearse the decisions with synthetic evidence"
    },
    {
      "type": "p",
      "text": "Use a tabletop exercise rather than printing a real key to test detection. Give the responder a fictional alert referencing run 120 and run 123, a credential identifier named demo-deploy-key, and an enablement time after run 119. These identifiers represent no actual credentials or executions."
    },
    {
      "type": "ul",
      "items": [
        "Case 1: The alert is closed, but the issuer still reports the old key active. Expected decision: containment is incomplete.",
        "Case 2: The replacement works, but the old key's revocation is unverified. Expected decision: recovery does not establish containment.",
        "Case 3: No alert exists for run 119. Expected decision: mark historical coverage as unverified, not clean.",
        "Case 4: The key is revoked and both referenced runs are reviewed, but issuer logs are unavailable. Expected decision: record the visibility gap; do not claim there was no misuse."
      ]
    },
    {
      "type": "p",
      "text": "These are proposed acceptance criteria, not measured results. Ask a reviewer to reconstruct the response from the record alone. If they cannot identify who owns the next action or why containment is considered complete, improve the record before automating ticket closure."
    },
    {
      "type": "h2",
      "text": "Reduce what the workflow can disclose"
    },
    {
      "type": "p",
      "text": "GitHub recommends masking sensitive values that are not already GitHub secrets with add-mask, and avoiding command-line secret arguments where possible. Its guidance also describes OIDC as an alternative to storing long-lived cloud credentials. None of those recommendations justify logging an entire environment or authentication response for convenience."
    },
    {
      "type": "p",
      "text": "For each workflow, review diagnostic output as an interface: which fields are necessary to troubleshoot, which can identify the operation without revealing access, and which should never be emitted. Test ordinary failures as well as success paths. A failed login or retry may produce different output from the path developers usually inspect."
    },
    {
      "type": "link",
      "href": "/insights/python-agent-dependencies-ci-trust-boundaries",
      "text": "Related: Keep dependency installation away from deployment credentials"
    },
    {
      "type": "p",
      "text": "The useful operational outcome is a response another engineer can verify. Preserve the distinction between no alert, no observed misuse, and confirmed invalidation of exposed access; each requires different evidence."
    }
  ]
};
