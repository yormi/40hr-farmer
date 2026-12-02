---
description: Test the Instagram PROFIT comment trigger end to end
---
1. Use Chrome "Browser 2" (decembre browser, logged in as guillaume23059).
2. Delete the previous PROFIT comment.
3. Comment PROFIT on an orisha_auto post not yet used. Pick it yourself.
4. Read the server log: `ssh root@172.105.6.173 journalctl -u ig-dm --since -3min`.

Caveat: ManyChat fires once per person per post.
