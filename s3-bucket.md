Structure

propedia-enterprise-production/
├── tenants/
│   ├── {tenant_id}/
│   │   ├── comps/
│   │   │   └── {comp_id}/
│   │   │       ├── public/
│   │   │       ├── private/
│   │   ├── jobs/
│   │   │   └── {job_id}/
│   │   │       ├── public/
│   │   │       ├── private/
│   │   ├── job_portfolios/
│   │   │   └── {job_id}/
│   │   │       ├── public/
│   │   │       ├── private/
│   └── shared/
│       └── no-image.png
├── temp/
│   └── reports-generated/
│   └── jobs-generated/
│   └── comp-files/
└── system/
    ├── logs/
    └── migrations/

Bucket policy
```js
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadComps",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::propedia-enterprise-staging/tenants/*/comps/*/public/*"
        },
        {
            "Sid": "PublicReadTemp",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::propedia-enterprise-staging/temp/reports-generated/*"
        },
        {
            "Sid": "PublicReadShared",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::propedia-enterprise-staging/tenants/shared/*"
        },
        {
            "Sid": "DenyInsecureTransport",
            "Effect": "Deny",
            "Principal": "*",
            "Action": "s3:*",
            "Resource": [
                "arn:aws:s3:::propedia-enterprise-staging",
                "arn:aws:s3:::propedia-enterprise-staging/*"
            ],
            "Condition": {
                "Bool": {
                    "aws:SecureTransport": "false"
                }
            }
        }
    ]
}
```