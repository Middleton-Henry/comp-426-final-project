import Link from "next/link";
export default function UserLink({id, name} : {id : String, name: string}) {
    const fullLink : string = "/games/" + id;
    return (
        <Link href= {fullLink}>{name}</Link>
    );
}