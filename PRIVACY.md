# Privacy

DeKo Git sends no telemetry. Git history and working files live in your repositories. Settings, account names, recent folders and local operation outcomes live in the application’s SQLite database. Working file backups created during an explicit restore live in the local recovery directory. The GitHub CLI manages connected GitHub sessions using its standard credential storage. Disconnecting those accounts in DeKo Git removes their connection in DeKo Git. The selected GitHub credential is used for authorized HTTPS requests to github.com. Other transports use your Git installation or SSH agent.

The app connects to GitHub during setup and explicit provider actions. Git transfers contact the remotes you choose. An update check contacts the feed configured by the distributor. Commit authors and version contents are transferred when you send versions to an online copy. Provider privacy and access controls apply once you send data.

Disconnecting removes the DeKo Git connection. You can revoke GitHub authorizations in your GitHub account settings. Repository files remain in their selected locations.
