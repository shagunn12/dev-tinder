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

- POST /connection/request/send/:status/:userId
- POST /connection/request/review/:status/:requestId

- status : interested, ignored, accepted, rejected

## userRouter

- GET /user/requests/sent
- GET /user/requests/received
- GET /user/feed
- GET /user/connections
