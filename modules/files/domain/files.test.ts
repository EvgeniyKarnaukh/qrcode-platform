import assert from "node:assert/strict";
import { test } from "node:test";
import { inlineLogo, logoFileId, logoKey } from "./logo.ts";
import { signedHeaders } from "./sigv4.ts";

test("designs without an uploaded logo are left alone", () => {
  for (const style of [null, undefined, "x", {}, { logo: null }, { logo: { kind: "preset", id: "link" } }]) {
    assert.equal(inlineLogo(style), null);
    assert.equal(logoFileId(style), null);
  }
});

test("a file id must be a hash, so it can never leave the logos folder", () => {
  const id = "a".repeat(64);
  assert.equal(logoFileId({ logo: { kind: "file", file: "../secret" } }), null);
  assert.equal(logoFileId({ logo: { kind: "file", file: id } }), id);
  assert.equal(logoKey(id), `logos/${id}.png`);
});

// "GET Object" and "PUT Object" examples published by AWS:
// https://docs.aws.amazon.com/AmazonS3/latest/API/sig-v4-header-based-auth.html
const aws = {
  region: "us-east-1",
  accessKeyId: "AKIAIOSFODNN7EXAMPLE",
  secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  now: new Date("2013-05-24T00:00:00Z"),
};

test("signs like the published AWS GET example", () => {
  const headers = signedHeaders({
    ...aws, method: "GET", url: new URL("https://examplebucket.s3.amazonaws.com/test.txt"), headers: { range: "bytes=0-9" },
  });
  assert.match(headers.authorization, /SignedHeaders=host;range;x-amz-content-sha256;x-amz-date, /);
  assert.match(headers.authorization, /Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41$/);
});

test("signs like the published AWS PUT example", () => {
  const headers = signedHeaders({
    ...aws, method: "PUT", url: new URL("https://examplebucket.s3.amazonaws.com/test%24file.text"),
    body: new TextEncoder().encode("Welcome to Amazon S3."),
    headers: { date: "Fri, 24 May 2013 00:00:00 GMT", "x-amz-storage-class": "REDUCED_REDUNDANCY" },
  });
  assert.match(headers.authorization, /Signature=98ad721746da40c64f1a55b78f14c238d841ea1380cd77a1b5971af0ece108bd$/);
});
