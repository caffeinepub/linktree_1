import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type OldLink = {
    id : Nat;
    title : Text;
    url : Text;
    platform : Text;
    order : Nat;
    active : Bool;
  };

  type OldUserProfile = {
    name : Text;
  };

  type OldActor = {
    links : Map.Map<Nat, OldLink>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    nextId : Nat;
  };

  type NewLink = {
    id : Nat;
    title : Text;
    url : Text;
    platform : Text;
    order : Nat;
    active : Bool;
  };

  type NewUserProfile = {
    name : Text;
  };

  type NewActor = {
    links : Map.Map<Nat, NewLink>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    nextId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    {
      links = old.links;
      userProfiles = old.userProfiles;
      nextId = old.nextId;
    };
  };
};
