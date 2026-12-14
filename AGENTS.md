# Project architecture

- Keep bill reads, writes, status changes, and same-tab notifications in the shared bill module so all rental screens use one source; browser storage remains prototype-only until authenticated Cloud persistence is implemented.