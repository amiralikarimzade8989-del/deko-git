# Extension design

Extension loading is deferred until the desktop core is stable. The proposed manifest contains a schema version, extension ID, compatible application versions, author, description, entry point and an explicit permission list. Installation would be local and each extension would require explicit enablement.

The first supported permissions should be read-only repository metadata and project-scoped UI actions. IPC namespaces, filesystem and network permissions need separate review. Credentials, general shell access and global project data should remain outside extension permissions. Feature status and compatibility belong in settings.
