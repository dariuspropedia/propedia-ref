## Yup.string().required() ##
`job_title_id: yup.string().label('Job Title').required()`<br>
This throws<br>
<i>Job Title must be a `string` type, but the final value was: `null`. If "null" is intended as an empty value be sure to mark the schema as `.nullable()`</i><br>
Not readable for end users.<br>

But `job_title_id: yup.string().label('Job Title').required().nullable()`<br>
This gives <i>Job Title is a required field</i> which is much more readable to users
