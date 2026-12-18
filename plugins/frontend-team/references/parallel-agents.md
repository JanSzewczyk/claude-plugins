# Agents running side by side

Used by `frontend-team`. Two agents that start or drive the app on the same port report each
other's server, so the QA pair running together gets:

- one app instance, started by the main session, whose URL both receive;
- disjoint port ranges for anything they start themselves: `qa-engineer` 8700-8799,
  `ui-qa-engineer` 8800-8899;
- their own work directories (`mktemp -d`) for screenshots and scripts.

Everything else runs one at a time.
