import Link from "next/link";
export default function UserLink({username} : {username : String}) {
    const fullLink : string = "/user/" + username;
    return (
        <Link href= {fullLink}>{username}</Link>
    );
}