# RGS R4.4 patch

This cumulative patch is generated against the uploaded R4.3 integrated source archive. Verify the input archive SHA-256 against `reports/RGS-R4.4-IMPLEMENTATION-REPORT.md` before applying.

From the extracted project root:

```sh
patch --dry-run -p1 < patches/RGS-R4.4/RGS-R4.4-integrated.patch
patch -p1 < patches/RGS-R4.4/RGS-R4.4-integrated.patch
node build.mjs
```

Run all `tests/*.mjs` scripts after applying. Do not apply to a different baseline without reconciling the source first.
