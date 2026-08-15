# DevTinder APIs

## authRouter

- POST /signup
- POST /login
- POST /logout

## profileRouter

- GET /profile/view
- PATCH /profile/edit
- PATCH /profile/password
- DELETE /profile

## connectionRouter

- POST /connection/request/send/interested/:userId
- POST /connection/request/send/ignored/:userId
- POST /connection/request/review/accepted/:requestId
- POST /connection/request/review/rejected/:requestId

## userRouter

- GET /user/feed
- GET /user/connections
- GET /user/requests/sent
- GET /user/requests/received
