import React from "react";

const Image = (props: Record<string, unknown>) => {
  const { fill, priority, ...rest } = props;
  return <img {...rest} />;
};

export default Image;
