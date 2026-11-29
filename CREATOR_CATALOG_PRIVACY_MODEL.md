# Creator Catalog Privacy Model

Streama's creator catalog uses **private managed-storage keys** while a submission is in `draft` or `submitted` moderation status. The creator catalog API rejects public HTTP URLs and IPFS identifiers for a submission because those references would not meet the private-review requirement.

The present foundation records rights attestations and references a private storage key; it does not yet expose a client-side file-upload endpoint. Before opening creator uploads, the owner must provision a storage path with private object access, malware scanning, and a server-side upload authorization workflow. Public playback delivery must be enabled only after an administrator approves a submission and rights review is complete.

The existing IPFS route remains unsuitable for pre-approval creator media because content-addressed CIDs can be publicly retrieved once known. It should only be used for intentionally public, approved assets or metadata after the rights workflow explicitly permits publication.
